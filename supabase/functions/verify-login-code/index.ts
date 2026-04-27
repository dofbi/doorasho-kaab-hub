import { createClient } from "npm:@supabase/supabase-js@2";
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
  trustDevice?: boolean;
  deviceName?: string;
}

// Hash code using SHA-256
async function hashCode(code: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(code);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Generate a secure random device token (32 bytes = 256 bits)
function generateDeviceToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

// Get client IP from request headers
function getClientIP(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
         req.headers.get("x-real-ip") || 
         "unknown";
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  const corsResponse = handleCorsPreflightRequest(req);
  if (corsResponse) return corsResponse;

  const corsHeaders = getCorsHeaders(req);

  try {
    const { email, password, code, trustDevice, deviceName }: VerifyCodeRequest = await req.json();

    // Validate input — return 200 with error so supabase-js client surfaces the message
    if (!email || !password || !code) {
      return new Response(
        JSON.stringify({ error: "Email, password, and verification code are required" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isValidEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate code format (6 digits)
    if (!/^\d{6}$/.test(code)) {
      return new Response(
        JSON.stringify({ error: "Invalid verification code format" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if max attempts exceeded for this specific code
    if (verificationRecord.attempts >= 5) {
      return new Response(
        JSON.stringify({ error: "Too many failed attempts for this code. Please request a new code." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let deviceToken: string | null = null;

    // If trust device is requested, create a trusted device record
    if (trustDevice) {
      const userId = signInData.user.id;
      
      // Check device limit (max 10 per user)
      const { count } = await supabaseAdmin
        .from("trusted_devices")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId);

      if (count && count >= 10) {
        // Remove the oldest trusted device
        const { data: oldestDevice } = await supabaseAdmin
          .from("trusted_devices")
          .select("id")
          .eq("user_id", userId)
          .order("last_used_at", { ascending: true })
          .limit(1)
          .single();

        if (oldestDevice) {
          await supabaseAdmin
            .from("trusted_devices")
            .delete()
            .eq("id", oldestDevice.id);
        }
      }

      // Generate new device token
      deviceToken = generateDeviceToken();
      const deviceTokenHash = await hashCode(deviceToken);
      const clientIP = getClientIP(req);
      
      // Set expiration to 30 days from now
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      const { error: insertError } = await supabaseAdmin
        .from("trusted_devices")
        .insert({
          user_id: userId,
          device_token_hash: deviceTokenHash,
          device_name: deviceName || "Unknown Device",
          ip_address: clientIP,
          expires_at: expiresAt,
        });

      if (insertError) {
        console.error("Failed to create trusted device:", insertError);
        // Don't fail the login, just log the error
        deviceToken = null;
      } else {
        console.log("Trusted device created for user:", email);
      }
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
      deviceToken, // Will be null if trust device wasn't requested or failed
    }, req);

  } catch (error) {
    console.error("Error in verify-login-code:", error);
    return createErrorResponse(error, "verify-login-code", req, 500);
  }
});
