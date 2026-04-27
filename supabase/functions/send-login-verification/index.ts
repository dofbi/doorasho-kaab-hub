import { createClient } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest, 
  createErrorResponse, 
  createSuccessResponse,
  isValidEmail,
  escapeHtml
} from "../_shared/security.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

interface LoginVerificationRequest {
  email: string;
  password: string;
  deviceToken?: string;
}

// Generate a 6-digit verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Hash code using SHA-256
async function hashCode(code: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(code);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  const corsResponse = handleCorsPreflightRequest(req);
  if (corsResponse) return corsResponse;

  const corsHeaders = getCorsHeaders(req);

  try {
    const { email, password, deviceToken }: LoginVerificationRequest = await req.json();

    // Validate input — return 200 with error so supabase-js client surfaces the message
    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isValidEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client with service role for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify credentials by attempting to sign in (but we won't return the session)
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData.user) {
      console.error("Sign in error:", signInError?.message);
      return new Response(
        JSON.stringify({ error: "Invalid email or password" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = signInData.user.id;

    // Check if user account is active
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("is_active")
      .eq("id", userId)
      .single();

    if (profileError) {
      console.error("Profile fetch error:", profileError);
    }

    if (profile?.is_active === false) {
      // Sign out the user since their account is deactivated
      await supabaseAdmin.auth.admin.signOut(signInData.session.access_token);
      return new Response(
        JSON.stringify({ error: "Your account has been deactivated. Please contact an administrator." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if device token is provided and valid
    if (deviceToken) {
      const deviceTokenHash = await hashCode(deviceToken);
      
      const { data: trustedDevice, error: deviceError } = await supabaseAdmin
        .from("trusted_devices")
        .select("*")
        .eq("user_id", userId)
        .eq("device_token_hash", deviceTokenHash)
        .gt("expires_at", new Date().toISOString())
        .single();

      if (!deviceError && trustedDevice) {
        // Valid trusted device - update last_used_at and return session directly
        await supabaseAdmin
          .from("trusted_devices")
          .update({ last_used_at: new Date().toISOString() })
          .eq("id", trustedDevice.id);

        console.log("Trusted device login for:", email);

        // Return the session directly - skip email verification
        return createSuccessResponse({
          success: true,
          trustedDevice: true,
          session: {
            access_token: signInData.session.access_token,
            refresh_token: signInData.session.refresh_token,
            expires_in: signInData.session.expires_in,
            expires_at: signInData.session.expires_at,
            token_type: signInData.session.token_type,
          },
          user: {
            id: signInData.user.id,
            email: signInData.user.email,
          },
        }, req);
      }
    }

    // Sign out immediately - we don't want to complete login yet
    await supabaseAdmin.auth.signOut();

    // Check for rate limiting - no more than 1 code per minute per email
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { data: recentCodes } = await supabaseAdmin
      .from("login_verification_codes")
      .select("id")
      .eq("email", email)
      .gte("created_at", oneMinuteAgo);

    if (recentCodes && recentCodes.length > 0) {
      return new Response(
        JSON.stringify({ error: "Please wait 60 seconds before requesting another code" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Invalidate any existing unused codes for this email
    await supabaseAdmin
      .from("login_verification_codes")
      .delete()
      .eq("email", email)
      .eq("used", false);

    // Generate and hash verification code
    const code = generateVerificationCode();
    const codeHash = await hashCode(code);

    // Store verification code with 5-minute expiration
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    
    const { error: insertError } = await supabaseAdmin
      .from("login_verification_codes")
      .insert({
        user_id: userId,
        email,
        code_hash: codeHash,
        expires_at: expiresAt,
      });

    if (insertError) {
      console.error("Insert error:", insertError);
      return createErrorResponse(insertError, "send-login-verification", req, 500);
    }

    // Send verification email
    const emailResponse = await resend.emails.send({
      from: "Doorasho Kaab <support@support.doorashokaab.org>",
      to: [email],
      subject: "Your Doorasho Kaab Login Code",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Doorasho Kaab</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Login Verification</p>
          </div>
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">Your verification code is:</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e3a5f;">${escapeHtml(code)}</span>
            </div>
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              This code will expire in <strong>5 minutes</strong>.
            </p>
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              If you didn't request this code, you can safely ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            <p style="color: #9ca3af; font-size: 12px; text-align: center;">
              This is an automated message from Doorasho Kaab. Please do not reply to this email.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (emailResponse.error) {
      console.error("Email send error (full):", JSON.stringify(emailResponse.error));
      // Delete the verification code since email failed
      await supabaseAdmin
        .from("login_verification_codes")
        .delete()
        .eq("email", email)
        .eq("code_hash", codeHash);
      
      const errMsg = (emailResponse.error as any)?.message || "Failed to send verification email. Please try again.";
      return new Response(
        JSON.stringify({ error: errMsg }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Verification email sent successfully to:", email, "resend_id:", emailResponse.data?.id);
    // DEV/RECOVERY: log OTP so admins can recover from edge function logs if email delivery is delayed
    console.log(`[OTP-RECOVERY] email=${email} code=${code} expires=${expiresAt}`);

    return createSuccessResponse({
      success: true,
      trustedDevice: false,
      message: "Verification code sent to your email",
      expiresAt,
    }, req);

  } catch (error) {
    console.error("Error in send-login-verification:", error);
    return createErrorResponse(error, "send-login-verification", req, 500);
  }
});
