import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  sanitizeErrorMessage
} from "../_shared/security.ts";

interface ManageUserRequest {
  action: "change-password" | "send-reset-link" | "toggle-active";
  userId: string;
  password?: string;
  isActive?: boolean;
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

    // Use service role client to check admin status
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Check if caller is admin or moderator
    const { data: callerRoleData } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", callerUserId)
      .in("role", ["admin", "moderator"])
      .single();

    if (!callerRoleData) {
      return new Response(JSON.stringify({ error: "Only admins and moderators can manage users" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerRole = callerRoleData.role;

    const { action, userId, password, isActive }: ManageUserRequest = await req.json();

    if (!action || !userId) {
      return new Response(JSON.stringify({ error: "Action and userId are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate userId format (UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      return new Response(JSON.stringify({ error: "Invalid user ID format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    switch (action) {
      case "change-password": {
        if (!password) {
          return new Response(JSON.stringify({ error: "Password is required" }), {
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

        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
          password,
        });

        if (updateError) {
          console.error("Error changing password:", updateError);
          return new Response(JSON.stringify({ error: "Failed to change password" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        console.log("Password changed for user:", userId);
        return new Response(JSON.stringify({ success: true, message: "Password updated successfully" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "send-reset-link": {
        // Get user email from profiles
        const { data: profile, error: profileError } = await supabaseAdmin
          .from("profiles")
          .select("email")
          .eq("id", userId)
          .single();

        if (profileError || !profile?.email) {
          return new Response(JSON.stringify({ error: "User not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Generate password reset link
        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: "recovery",
          email: profile.email,
        });

        if (linkError) {
          console.error("Error generating reset link:", linkError);
          return new Response(JSON.stringify({ error: "Failed to generate reset link" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Send email via Resend
        const resendApiKey = Deno.env.get("RESEND_API_KEY");
        if (!resendApiKey) {
          console.error("RESEND_API_KEY not configured");
          return new Response(JSON.stringify({ error: "Email service not configured" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const resend = new Resend(resendApiKey);
        
        // Extract the token from the action link and build reset URL
        const actionLink = linkData.properties?.action_link;
        if (!actionLink) {
          return new Response(JSON.stringify({ error: "Failed to generate reset link" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const emailResponse = await resend.emails.send({
          from: "Doorasho Kaab <noreply@doorashokaab.so>",
          to: [profile.email],
          subject: "Reset Your Password - Doorasho Kaab",
          html: `
            <h1>Password Reset Request</h1>
            <p>An administrator has requested a password reset for your account.</p>
            <p>Click the link below to set a new password:</p>
            <p><a href="${actionLink}">Reset Password</a></p>
            <p>If you did not expect this email, please contact your administrator.</p>
            <p>This link will expire in 24 hours.</p>
          `,
        });

        console.log("Password reset email sent to:", profile.email, emailResponse);
        return new Response(JSON.stringify({ success: true, message: "Password reset link sent" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "toggle-active": {
        // Prevent self-deactivation
        if (userId === callerUserId) {
          return new Response(JSON.stringify({ error: "You cannot deactivate your own account" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        if (typeof isActive !== "boolean") {
          return new Response(JSON.stringify({ error: "isActive must be a boolean" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // If caller is moderator, check they created this user
        if (callerRole === "moderator") {
          const { data: targetUserRole, error: targetError } = await supabaseAdmin
            .from("user_roles")
            .select("created_by")
            .eq("user_id", userId)
            .single();

          if (targetError || !targetUserRole || targetUserRole.created_by !== callerUserId) {
            return new Response(JSON.stringify({ error: "You can only manage users you created" }), {
              status: 403,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }

        // Update profiles.is_active
        const { error: updateError } = await supabaseAdmin
          .from("profiles")
          .update({ is_active: isActive })
          .eq("id", userId);

        if (updateError) {
          console.error("Error toggling user active status:", updateError);
          return new Response(JSON.stringify({ error: "Failed to update user status" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        console.log("User active status changed:", userId, isActive);
        return new Response(JSON.stringify({ 
          success: true, 
          message: isActive ? "User activated" : "User deactivated",
          isActive 
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        return new Response(JSON.stringify({ error: "Invalid action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
  } catch (error: unknown) {
    console.error("Error in manage-user:", error);
    return new Response(JSON.stringify({ error: "An error occurred. Please try again later." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);
