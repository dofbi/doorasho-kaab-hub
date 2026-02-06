import { createClient } from "https://esm.sh/@supabase/supabase-js@2.91.1";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  checkRateLimit,
  incrementRateLimit,
  createRateLimitResponse,
  getClientIP
} from "../_shared/security.ts";

// Rate limit: 30 requests per 5 minutes per IP
const RATE_LIMIT_MAX_REQUESTS = 30;
const RATE_LIMIT_WINDOW_SECONDS = 5 * 60; // 5 minutes

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  const corsHeaders = getCorsHeaders(req);

  try {
    // Rate limiting: check before processing
    const clientIP = getClientIP(req);
    const rateLimitResult = await checkRateLimit(
      clientIP,
      'get-evidence-url',
      RATE_LIMIT_MAX_REQUESTS,
      RATE_LIMIT_WINDOW_SECONDS
    );

    if (!rateLimitResult.allowed) {
      console.log(`Rate limit exceeded for get-evidence-url: ${clientIP}`);
      return createRateLimitResponse(req, rateLimitResult.retryAfterSeconds, 'get-evidence-url');
    }

    // Increment rate limit counter
    await incrementRateLimit(clientIP, 'get-evidence-url', RATE_LIMIT_WINDOW_SECONDS);

    const { trackingCode, filePath } = await req.json();

    if (!trackingCode || !filePath) {
      return new Response(
        JSON.stringify({ error: 'Missing trackingCode or filePath' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate tracking code format
    if (!trackingCode.startsWith('DK-')) {
      return new Response(
        JSON.stringify({ error: 'Invalid tracking code format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client with service role to verify incident exists
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Verify the tracking code exists and the file belongs to this incident
    const { data: incident, error: incidentError } = await supabaseAdmin
      .from('incidents')
      .select('id, evidence_files')
      .eq('tracking_code', trackingCode)
      .maybeSingle();

    if (incidentError || !incident) {
      return new Response(
        JSON.stringify({ error: 'Invalid tracking code' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify the requested file is part of this incident's evidence
    if (!incident.evidence_files || !incident.evidence_files.includes(filePath)) {
      return new Response(
        JSON.stringify({ error: 'File not associated with this incident' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate a signed URL with 1 hour expiry
    const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin
      .storage
      .from('evidence')
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (signedUrlError || !signedUrlData?.signedUrl) {
      console.error('Error creating signed URL:', signedUrlError);
      return new Response(
        JSON.stringify({ error: 'Failed to generate file URL' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ signedUrl: signedUrlData.signedUrl }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in get-evidence-url:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
