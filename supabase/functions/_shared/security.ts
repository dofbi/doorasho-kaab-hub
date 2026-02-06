// Shared security utilities for edge functions

// Allowed origins for CORS - add your production domains here
const PRODUCTION_ORIGINS = [
  'https://doorasho-kaab-hub.lovable.app',
  'https://doorashokaab.org',
  'https://www.doorashokaab.org',
  'http://doorashokaab.org',
  'http://www.doorashokaab.org',
];

// Lovable preview domain pattern
const LOVABLE_PREVIEW_PATTERN = /^https:\/\/id-preview--[a-f0-9-]+\.lovable\.app$/;

// Lovable project domain pattern (for development/preview URLs)
const LOVABLE_PROJECT_PATTERN = /^https:\/\/[a-f0-9-]+\.lovableproject\.com$/;

// Localhost pattern for development
const LOCALHOST_PATTERN = /^http:\/\/localhost(:\d+)?$/;

/**
 * Get CORS headers with origin validation
 * Only allows requests from known production domains and Lovable preview domains
 */
export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') || '';
  
  // Check if origin is allowed
  const isAllowed = PRODUCTION_ORIGINS.includes(origin) || 
                    LOVABLE_PREVIEW_PATTERN.test(origin) ||
                    LOVABLE_PROJECT_PATTERN.test(origin) ||
                    LOCALHOST_PATTERN.test(origin);
  
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : PRODUCTION_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };
}

/**
 * Sanitize error messages before sending to clients
 * Logs full error server-side but returns generic messages to clients
 */
export function sanitizeErrorMessage(error: unknown, context: string): string {
  // Always log full error server-side for debugging
  console.error(`Error in ${context}:`, error);
  
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    // Map known error patterns to safe, user-friendly messages
    if (message.includes('duplicate') || message.includes('unique constraint') || 
        message.includes('already registered') || message.includes('already exists')) {
      return 'This email address is already registered';
    }
    
    if (message.includes('foreign key') || message.includes('violates')) {
      return 'Invalid data provided';
    }
    
    if (message.includes('not found') || message.includes('does not exist')) {
      return 'Resource not found';
    }
    
    if (message.includes('permission') || message.includes('unauthorized') ||
        message.includes('denied') || message.includes('forbidden')) {
      return 'You do not have permission to perform this action';
    }
    
    if (message.includes('invalid') && message.includes('password')) {
      return 'Invalid credentials';
    }
    
    if (message.includes('expired')) {
      return 'Your session has expired. Please try again.';
    }
    
    if (message.includes('rate limit') || message.includes('too many')) {
      return 'Too many requests. Please wait and try again.';
    }
  }
  
  // Generic error for everything else - never expose internal details
  return 'An error occurred. Please try again later.';
}

/**
 * HTML escape function to prevent XSS in email content
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Email format validation
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsPreflightRequest(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: getCorsHeaders(req) });
  }
  return null;
}

/**
 * Create a standardized error response with sanitized message
 */
export function createErrorResponse(
  error: unknown, 
  context: string, 
  req: Request,
  statusCode: number = 500
): Response {
  const safeMessage = sanitizeErrorMessage(error, context);
  return new Response(
    JSON.stringify({ error: safeMessage }),
    { 
      status: statusCode, 
      headers: { ...getCorsHeaders(req), 'Content-Type': 'application/json' } 
    }
  );
}

/**
 * Create a standardized success response
 */
export function createSuccessResponse(
  data: Record<string, unknown>,
  req: Request,
  statusCode: number = 200
): Response {
  return new Response(
    JSON.stringify(data),
    { 
      status: statusCode, 
      headers: { ...getCorsHeaders(req), 'Content-Type': 'application/json' } 
    }
  );
}

// ============================================
// Rate Limiting Utilities
// ============================================

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.91.1";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
}

/**
 * Get or create a Supabase admin client for rate limiting operations
 */
function getSupabaseAdmin(): SupabaseClient {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
}

/**
 * Check rate limit for an identifier and endpoint
 * Uses fixed window algorithm with database persistence
 */
export async function checkRateLimit(
  identifier: string,
  endpoint: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const supabaseAdmin = getSupabaseAdmin();
  const windowStart = new Date(Date.now() - windowSeconds * 1000);
  
  try {
    // Check current rate limit record
    const { data, error } = await supabaseAdmin
      .from('rate_limits')
      .select('request_count, window_start')
      .eq('identifier', identifier)
      .eq('endpoint', endpoint)
      .gte('window_start', windowStart.toISOString())
      .maybeSingle();
    
    if (error) {
      console.error('Rate limit check error:', error);
      // Fail open - allow request if rate limiting fails
      return { 
        allowed: true, 
        remaining: maxRequests, 
        resetAt: new Date(Date.now() + windowSeconds * 1000),
        retryAfterSeconds: 0
      };
    }
    
    if (!data) {
      // No record in current window - allowed
      return { 
        allowed: true, 
        remaining: maxRequests - 1, 
        resetAt: new Date(Date.now() + windowSeconds * 1000),
        retryAfterSeconds: 0
      };
    }
    
    const remaining = Math.max(0, maxRequests - data.request_count);
    const resetAt = new Date(new Date(data.window_start).getTime() + windowSeconds * 1000);
    const retryAfterSeconds = Math.ceil((resetAt.getTime() - Date.now()) / 1000);
    
    return {
      allowed: data.request_count < maxRequests,
      remaining: Math.max(0, remaining - 1),
      resetAt,
      retryAfterSeconds: Math.max(0, retryAfterSeconds)
    };
  } catch (err) {
    console.error('Rate limit check exception:', err);
    // Fail open
    return { 
      allowed: true, 
      remaining: maxRequests, 
      resetAt: new Date(Date.now() + windowSeconds * 1000),
      retryAfterSeconds: 0
    };
  }
}

/**
 * Increment the rate limit counter for an identifier and endpoint
 * Creates a new record if none exists in current window
 */
export async function incrementRateLimit(
  identifier: string,
  endpoint: string,
  windowSeconds: number
): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  const windowStart = new Date(Date.now() - windowSeconds * 1000);
  
  try {
    // First, try to update existing record in current window
    const { data: existing } = await supabaseAdmin
      .from('rate_limits')
      .select('id, request_count, window_start')
      .eq('identifier', identifier)
      .eq('endpoint', endpoint)
      .gte('window_start', windowStart.toISOString())
      .maybeSingle();
    
    if (existing) {
      // Update existing record
      await supabaseAdmin
        .from('rate_limits')
        .update({ request_count: existing.request_count + 1 })
        .eq('id', existing.id);
    } else {
      // Create new record, using upsert to handle race conditions
      await supabaseAdmin
        .from('rate_limits')
        .upsert({
          identifier,
          endpoint,
          request_count: 1,
          window_start: new Date().toISOString()
        }, {
          onConflict: 'identifier,endpoint'
        });
    }
  } catch (err) {
    // Log but don't fail the request
    console.error('Rate limit increment error:', err);
  }
}

/**
 * Create a standardized 429 Too Many Requests response
 */
export function createRateLimitResponse(
  req: Request,
  retryAfterSeconds: number,
  endpoint: string
): Response {
  return new Response(
    JSON.stringify({ 
      error: 'Too many requests. Please try again later.',
      retryAfter: retryAfterSeconds,
      endpoint
    }),
    { 
      status: 429, 
      headers: { 
        ...getCorsHeaders(req), 
        'Content-Type': 'application/json',
        'Retry-After': String(retryAfterSeconds)
      } 
    }
  );
}

/**
 * Get client IP address from request headers
 * Supports various proxy headers
 */
export function getClientIP(req: Request): string {
  // Check common proxy headers
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    // Take the first IP in the chain
    return forwardedFor.split(',')[0].trim();
  }
  
  const realIP = req.headers.get('x-real-ip');
  if (realIP) {
    return realIP.trim();
  }
  
  const cfConnectingIP = req.headers.get('cf-connecting-ip');
  if (cfConnectingIP) {
    return cfConnectingIP.trim();
  }
  
  // Fallback to a generic identifier if no IP found
  return 'unknown';
  return new Response(
    JSON.stringify(data),
    { 
      status: statusCode, 
      headers: { ...getCorsHeaders(req), 'Content-Type': 'application/json' } 
    }
  );
}
