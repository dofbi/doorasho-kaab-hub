import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "npm:resend@2.0.0";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  sanitizeErrorMessage,
  isValidEmail
} from "../_shared/security.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const LOGIN_URL = "https://doorashokaab.org/admin";

// Escape HTML to prevent XSS
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Generate welcome email HTML
function generateWelcomeEmailHtml(fullName: string, email: string, password: string, role: string): string {
  const safeName = escapeHtml(fullName || "User");
  const safeRole = escapeHtml(role);
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Doorasho Kaab</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Welcome to Doorasho Kaab</h1>
              <p style="margin: 10px 0 0; color: #e0e7ff; font-size: 16px;">Admin Portal Access</p>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                Hello <strong>${safeName}</strong>,
              </p>
              <p style="margin: 0 0 30px; color: #374151; font-size: 16px; line-height: 1.6;">
                Your admin account has been created successfully. Below are your login credentials:
              </p>
              
              <!-- Credentials Box -->
              <table role="presentation" style="width: 100%; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 30px;">
                <tr>
                  <td style="padding: 24px;">
                    <p style="margin: 0 0 12px; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Your Login Details</p>
                    
                    <table role="presentation" style="width: 100%;">
                      <tr>
                        <td style="padding: 8px 0; color: #475569; font-size: 14px; width: 100px;">Username:</td>
                        <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600;">${email}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #475569; font-size: 14px;">Password:</td>
                        <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; font-family: monospace; background-color: #fef3c7; padding: 4px 8px; border-radius: 4px;">${password}</td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0; color: #475569; font-size: 14px;">Role:</td>
                        <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-transform: capitalize;">${safeRole}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Login Button -->
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td align="center">
                    <a href="${LOGIN_URL}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                      Login to Admin Portal
                    </a>
                  </td>
                </tr>
              </table>
              
              <!-- Security Notice -->
              <table role="presentation" style="width: 100%; margin-top: 30px; background-color: #fef9c3; border-radius: 8px; border-left: 4px solid #eab308;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0; color: #854d0e; font-size: 14px; line-height: 1.5;">
                      <strong>⚠️ Security Recommendation:</strong> For your security, please change your password after your first login.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #f8fafc; border-radius: 0 0 12px 12px; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; color: #64748b; font-size: 14px; text-align: center; line-height: 1.5;">
                If you have any questions, please contact our support team.
              </p>
              <p style="margin: 10px 0 0; color: #94a3b8; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} Doorasho Kaab. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  role: "admin" | "moderator" | "viewer" | "supervision";
  currentCity?: string;
  pollingStationId?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  const corsHeaders = getCorsHeaders(req);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify the user is authenticated
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
    
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerUserId = user.id;

    // Use service role client to check admin/moderator status
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Check if caller is admin
    const { data: adminRoleData } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", callerUserId)
      .eq("role", "admin")
      .single();

    const isCallerAdmin = !!adminRoleData;

    // Check if caller is moderator (if not admin)
    let isCallerModerator = false;
    if (!isCallerAdmin) {
      const { data: modRoleData } = await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", callerUserId)
        .eq("role", "moderator")
        .single();
      isCallerModerator = !!modRoleData;
    }

    // Must be admin or moderator to create users
    if (!isCallerAdmin && !isCallerModerator) {
      return new Response(JSON.stringify({ error: "Only admins and moderators can create users" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { email, password, fullName, role, currentCity, pollingStationId }: CreateUserRequest = await req.json();

    // Moderators can only create viewers
    if (isCallerModerator && !isCallerAdmin && role !== "viewer") {
      return new Response(JSON.stringify({ error: "Moderators can only create viewer accounts" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate input
    if (!email || !password || !role) {
      return new Response(JSON.stringify({ error: "Email, password, and role are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Email format validation
    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Password complexity requirements: min 8 chars, uppercase, lowercase, and number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      return new Response(JSON.stringify({ error: "Password must be at least 8 characters with uppercase, lowercase, and numbers" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate fullName length and content
    if (fullName && (fullName.length > 100 || !/^[\p{L}\s'-]*$/u.test(fullName))) {
      return new Response(JSON.stringify({ error: "Invalid name format or too long (max 100 characters)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const validRoles = ["admin", "moderator", "viewer", "supervision"];
    if (!validRoles.includes(role)) {
      return new Response(JSON.stringify({ error: "Invalid role" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build user metadata
    const userMetadata: Record<string, string> = {
      full_name: fullName || "",
    };
    if (currentCity) {
      userMetadata.current_city = currentCity;
    }
    if (pollingStationId) {
      userMetadata.polling_station_id = pollingStationId;
    }

    // Create the user account directly
    const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: userMetadata,
    });

    if (createError) {
      console.error("Error creating user:", createError);
      
      // Check for duplicate email error specifically
      if (createError.message?.includes("already been registered") || 
          (createError as { code?: string }).code === "email_exists") {
        return new Response(JSON.stringify({ error: "This email address is already registered" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      // Sanitize other error messages before returning
      const safeMessage = sanitizeErrorMessage(createError, "create-admin-user");
      return new Response(JSON.stringify({ error: safeMessage }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const newUserId = userData.user.id;

    // Assign the role to the user
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({
        user_id: newUserId,
        role,
        created_by: callerUserId,
      });

    if (roleError) {
      console.error("Error assigning role:", roleError);
      // Delete the user if role assignment fails
      await supabaseAdmin.auth.admin.deleteUser(newUserId);
      return new Response(JSON.stringify({ error: "Failed to create user. Please try again." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("User created successfully:", email, role, "by", isCallerAdmin ? "admin" : "moderator");

    // Send welcome email with login credentials
    try {
      const emailHtml = generateWelcomeEmailHtml(fullName, email, password, role);
      const { error: emailError } = await resend.emails.send({
        from: "Doorasho Kaab <support@support.doorashokaab.org>",
        to: [email],
        subject: "Welcome to Doorasho Kaab Admin Portal - Your Login Credentials",
        html: emailHtml,
      });

      if (emailError) {
        console.error("Failed to send welcome email:", emailError);
        // Don't fail user creation if email fails
      } else {
        console.log("Welcome email sent successfully to:", email);
      }
    } catch (emailErr) {
      console.error("Error sending welcome email:", emailErr);
      // Don't fail user creation if email fails
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: "User created successfully",
      user: {
        id: newUserId,
        email,
        role,
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error in create-admin-user:", error);
    // Return generic error - never expose internal details
    return new Response(JSON.stringify({ error: "An error occurred. Please try again later." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);
