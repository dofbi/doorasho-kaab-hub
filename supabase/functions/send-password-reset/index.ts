import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  isValidEmail,
  checkRateLimit,
  incrementRateLimit,
  createRateLimitResponse,
  getClientIP
} from "../_shared/security.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Rate limit: 5 requests per 15 minutes per IP+email combination
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_SECONDS = 15 * 60; // 15 minutes

interface ResetRequest {
  email: string;
  redirectUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  const corsHeaders = getCorsHeaders(req);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { email, redirectUrl }: ResetRequest = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Rate limiting: check before processing
    const clientIP = getClientIP(req);
    const rateLimitIdentifier = `${clientIP}:${email.toLowerCase()}`;
    const rateLimitResult = await checkRateLimit(
      rateLimitIdentifier,
      'send-password-reset',
      RATE_LIMIT_MAX_REQUESTS,
      RATE_LIMIT_WINDOW_SECONDS
    );

    if (!rateLimitResult.allowed) {
      console.log(`Rate limit exceeded for password reset: ${rateLimitIdentifier}`);
      return createRateLimitResponse(req, rateLimitResult.retryAfterSeconds, 'send-password-reset');
    }

    // Increment rate limit counter
    await incrementRateLimit(rateLimitIdentifier, 'send-password-reset', RATE_LIMIT_WINDOW_SECONDS);

    // Always return the same response to prevent user enumeration
    const successResponse = { success: true, message: "If an account exists, a reset email has been sent" };

    // Check if user exists and has an admin role
    const { data: userData } = await supabaseAdmin.auth.admin.listUsers();
    const user = userData?.users?.find((u) => u.email === email);

    if (!user) {
      // Don't reveal if user exists or not for security
      return new Response(JSON.stringify(successResponse), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if user has admin role
    const { data: roleData } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!roleData) {
      // User exists but no admin role - still return success for security
      return new Response(JSON.stringify(successResponse), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate password reset link using Supabase
    const { data: resetData, error: resetError } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: email,
      options: {
        redirectTo: redirectUrl,
      },
    });

    if (resetError || !resetData) {
      // Log error server-side but don't expose details
      console.error("Error generating reset link:", resetError);
      // Still return success to prevent information disclosure
      return new Response(JSON.stringify(successResponse), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract the token from the action link
    const actionLink = resetData.properties?.action_link;
    
    // Send password reset email
    const emailResponse = await resend.emails.send({
      from: "Doorasho Kaab <support@support.doorashokaab.org>",
      to: [email],
      subject: "Reset your password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a1a;">Password Reset Request</h1>
          <p>Hello,</p>
          <p>You requested to reset your password for the Election Monitor admin portal.</p>
          <p>Click the button below to set a new password:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${actionLink}" 
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">This link will expire in 1 hour.</p>
          <p style="color: #666; font-size: 14px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    console.log("Password reset email sent:", emailResponse);

    return new Response(JSON.stringify(successResponse), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    // Log error server-side for debugging
    console.error("Error in send-password-reset:", error);
    
    // Return generic error - never expose internal details
    return new Response(JSON.stringify({ error: "An error occurred. Please try again later." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);
