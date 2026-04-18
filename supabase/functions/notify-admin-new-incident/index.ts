import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest,
  createErrorResponse,
  createSuccessResponse,
  escapeHtml,
  checkRateLimit,
  incrementRateLimit,
  createRateLimitResponse,
  getClientIP
} from "../_shared/security.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Rate limit: 10 requests per 1 minute per IP
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_WINDOW_SECONDS = 60; // 1 minute

interface NotificationRequest {
  incidentId: string;
  trackingCode: string;
  incidentTitle: string;
  incidentType: string;
  location: string;
  region?: string;
  city?: string;
  district?: string;
  priority?: string;
  incidentDate?: string;
  incidentTime?: string;
}

const incidentTypeLabels: Record<string, string> = {
  voter_intimidation: "Voter Intimidation",
  ballot_tampering: "Ballot Tampering",
  polling_station_issues: "Polling Station Issues",
  registration_problems: "Registration Problems",
  campaign_violations: "Campaign Violations",
  accessibility_issues: "Accessibility Issues",
  other: "Other",
};

const priorityLabels: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "#22c55e" },
  medium: { label: "Medium", color: "#f59e0b" },
  high: { label: "High", color: "#ef4444" },
  critical: { label: "Critical", color: "#dc2626" },
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  try {
    // Rate limiting: check before processing
    const clientIP = getClientIP(req);
    const rateLimitResult = await checkRateLimit(
      clientIP,
      'notify-admin-new-incident',
      RATE_LIMIT_MAX_REQUESTS,
      RATE_LIMIT_WINDOW_SECONDS
    );

    if (!rateLimitResult.allowed) {
      console.log(`Rate limit exceeded for notify-admin-new-incident: ${clientIP}`);
      return createRateLimitResponse(req, rateLimitResult.retryAfterSeconds, 'notify-admin-new-incident');
    }

    // Increment rate limit counter
    await incrementRateLimit(clientIP, 'notify-admin-new-incident', RATE_LIMIT_WINDOW_SECONDS);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { 
      incidentId,
      trackingCode, 
      incidentTitle,
      incidentType,
      location,
      region,
      city,
      district,
      priority,
      incidentDate,
      incidentTime,
    }: NotificationRequest = await req.json();

    if (!incidentId || !trackingCode || !incidentType || !location) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // Step 1: Get admin + moderator user IDs from user_roles
    const { data: recipientRoles, error: rolesError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .in("role", ["admin", "moderator"]);

    if (rolesError) {
      console.error("Error fetching recipient roles:", rolesError);
      return createErrorResponse(rolesError, "notify-admin-new-incident", req);
    }

    if (!recipientRoles || recipientRoles.length === 0) {
      console.log("No recipient users found to notify");
      return createSuccessResponse({ success: true, message: "No recipients to notify" }, req);
    }

    // Deduplicate user IDs (in case a user has multiple roles)
    const recipientUserIds = Array.from(new Set(recipientRoles.map(r => r.user_id)));

    // Step 2: Get emails from profiles using the recipient user IDs
    const { data: recipientProfiles, error: profilesError } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .in("id", recipientUserIds);

    if (profilesError) {
      console.error("Error fetching recipient profiles:", profilesError);
      return createErrorResponse(profilesError, "notify-admin-new-incident", req);
    }

    // Extract recipient emails
    const recipientEmails = recipientProfiles
      ?.map(p => p.email)
      .filter((email): email is string => !!email) || [];

    if (recipientEmails.length === 0) {
      console.log("No recipient emails found");
      return createSuccessResponse({ success: true, message: "No recipient emails found" }, req);
    }

    const typeLabel = incidentTypeLabels[incidentType] || incidentType;
    const submittedAt = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    // Build admin dashboard link
    const adminIncidentUrl = `https://doorasho-kaab-hub.lovable.app/admin/incidents/${incidentId}`;

    let emailSent = false;
    let emailError: unknown = null;
    
    try {
      const emailResponse = await resend.emails.send({
        from: "Doorasho Kaab <support@support.doorashokaab.org>",
        to: recipientEmails,
        subject: `New Incident Report: ${escapeHtml(trackingCode)}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">🚨 New Incident Report</h1>
              <p style="margin: 5px 0 0 0; opacity: 0.9;">A citizen has submitted a new report</p>
            </div>
            
            <div style="border: 1px solid #e2e8f0; border-top: none; padding: 30px; border-radius: 0 0 8px 8px;">
              <p style="font-size: 16px; color: #333;">
                A new incident report has been submitted and requires your attention.
              </p>
              
              <div style="background-color: #f7fafc; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <p style="margin: 0 0 10px 0;">
                  <strong>Tracking Code:</strong> 
                  <span style="font-family: monospace; background: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${escapeHtml(trackingCode)}</span>
                </p>
                <p style="margin: 0 0 10px 0;">
                  <strong>Type:</strong> ${escapeHtml(typeLabel)}
                </p>
                <p style="margin: 0 0 10px 0;">
                  <strong>Title:</strong> ${escapeHtml(incidentTitle)}
                </p>
                <p style="margin: 0 0 10px 0;">
                  <strong>Location:</strong> ${escapeHtml(location)}
                </p>
                ${region ? `<p style="margin: 0 0 10px 0;"><strong>Region:</strong> ${escapeHtml(region)}</p>` : ''}
                ${city ? `<p style="margin: 0 0 10px 0;"><strong>City:</strong> ${escapeHtml(city)}</p>` : ''}
                ${district ? `<p style="margin: 0 0 10px 0;"><strong>District:</strong> ${escapeHtml(district)}</p>` : ''}
                ${priority ? `<p style="margin: 0 0 10px 0;">
                  <strong>Priority:</strong> 
                  <span style="background: ${priorityLabels[priority]?.color || '#6b7280'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px;">
                    ${escapeHtml(priorityLabels[priority]?.label || priority)}
                  </span>
                </p>` : ''}
                ${incidentDate || incidentTime ? `<p style="margin: 0 0 10px 0;">
                  <strong>Incident Date/Time:</strong> 
                  ${incidentDate ? escapeHtml(incidentDate) : ''} ${incidentTime ? `at ${escapeHtml(incidentTime)}` : ''}
                </p>` : ''}
                <p style="margin: 0;">
                  <strong>Submitted:</strong> ${submittedAt}
                </p>
              </div>
              
              <p style="text-align: center; margin: 30px 0;">
                <a href="${adminIncidentUrl}" 
                   style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                  View Incident Details
                </a>
              </p>
              
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
              
              <p style="font-size: 12px; color: #999; text-align: center;">
                This is an automated notification from the Election Monitor system.<br />
                Please do not reply to this email.
              </p>
            </div>
          </div>
        `,
      });

      console.log("Recipient notification emails sent:", emailResponse);
      emailSent = true;
    } catch (err) {
      console.error("Email sending failed, will create in-app notifications:", err);
      emailError = err;
    }

    // Create in-app notifications for all admins (always, as fallback or supplement)
    const notificationMessage = `${typeLabel} reported at ${location}${city ? `, ${city}` : ''}${priority ? ` (${priorityLabels[priority]?.label || priority} priority)` : ''}`;
    
    const notificationsToInsert = recipientUserIds.map(userId => ({
      user_id: userId,
      incident_id: incidentId,
      title: `New Incident: ${trackingCode}`,
      message: notificationMessage,
      type: 'new_incident',
      is_read: false,
    }));

    const { error: notificationError } = await supabaseAdmin
      .from("admin_notifications")
      .insert(notificationsToInsert);

    if (notificationError) {
      console.error("Error creating in-app notifications:", notificationError);
    } else {
      console.log(`Created ${notificationsToInsert.length} in-app notification(s)`);
    }

    // Return appropriate response
    if (emailSent) {
      return createSuccessResponse({ 
        success: true, 
        message: `Email sent to ${recipientEmails.length} recipient(s), in-app notifications created` 
      }, req);
    } else {
      // Email failed but in-app notifications were created
      console.log("Email failed but in-app fallback succeeded");
      return createSuccessResponse({ 
        success: true, 
        message: `Email delivery failed, in-app notifications created for ${recipientUserIds.length} recipient(s)`,
        emailError: emailError instanceof Error ? emailError.message : "Unknown email error"
      }, req);
    }
  } catch (error: unknown) {
    return createErrorResponse(error, "notify-admin-new-incident", req);
  }
};

serve(handler);
