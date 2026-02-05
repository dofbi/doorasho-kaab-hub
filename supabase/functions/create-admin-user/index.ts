import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  sanitizeErrorMessage,
  isValidEmail
} from "../_shared/security.ts";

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
