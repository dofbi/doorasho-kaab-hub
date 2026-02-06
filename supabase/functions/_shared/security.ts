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
