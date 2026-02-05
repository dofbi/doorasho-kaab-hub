import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest, 
  createErrorResponse, 
  createSuccessResponse,
  isValidEmail
} from "../_shared/security.ts";

interface VerifyCodeRequest {
  email: string;
  password: string;
  code: string;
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
    const { email, password, code }: VerifyCodeRequest = await req.json();

    // Validate input
    if (!email || !password || !code) {
      return new Response(
        JSON.stringify({ error: "Email, password, and verification code are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isValidEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate code format (6 digits)
    if (!/^\d{6}$/.test(code)) {
      return new Response(
        JSON.stringify({ error: "Invalid verification code format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client with service role
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check for lockout (5 failed attempts in last 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data: recentAttempts } = await supabaseAdmin
      .from("login_verification_codes")
      .select("attempts")
      .eq("email", email)
      .gte("created_at", fifteenMinutesAgo);

    const totalAttempts = recentAttempts?.reduce((sum, r) => sum + r.attempts, 0) || 0;
    if (totalAttempts >= 15) {
      return new Response(
        JSON.stringify({ error: "Too many failed attempts. Please try again in 15 minutes." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Find valid verification code
    const { data: verificationRecord, error: fetchError } = await supabaseAdmin
      .from("login_verification_codes")
      .select("*")
      .eq("email", email)
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !verificationRecord) {
      return new Response(
        JSON.stringify({ error: "Verification code expired or not found. Please request a new code." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if max attempts exceeded for this specific code
    if (verificationRecord.attempts >= 5) {
      return new Response(
        JSON.stringify({ error: "Too many failed attempts for this code. Please request a new code." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Hash the provided code and compare
    const providedCodeHash = await hashCode(code);

    if (providedCodeHash !== verificationRecord.code_hash) {
      // Increment attempts
      await supabaseAdmin
        .from("login_verification_codes")
        .update({ attempts: verificationRecord.attempts + 1 })
        .eq("id", verificationRecord.id);

      const remainingAttempts = 4 - verificationRecord.attempts;
      return new Response(
        JSON.stringify({ 
          error: `Invalid verification code. ${remainingAttempts > 0 ? `${remainingAttempts} attempts remaining.` : "Please request a new code."}` 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Code is valid - mark as used
    await supabaseAdmin
      .from("login_verification_codes")
      .update({ used: true })
      .eq("id", verificationRecord.id);

    // Now complete the actual sign in
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData.session) {
      console.error("Final sign in error:", signInError);
      return new Response(
        JSON.stringify({ error: "Failed to complete login. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Login verification successful for:", email);

    // Return the session data for the client
    return createSuccessResponse({
      success: true,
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

  } catch (error) {
    console.error("Error in verify-login-code:", error);
    return createErrorResponse(error, "verify-login-code", req, 500);
  }
});
