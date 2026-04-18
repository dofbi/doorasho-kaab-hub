import { createClient } from "https://esm.sh/@supabase/supabase-js@2.91.1";
import {
  getCorsHeaders,
  handleCorsPreflightRequest,
  createErrorResponse,
  createSuccessResponse,
  escapeHtml,
  checkRateLimit,
  incrementRateLimit,
  createRateLimitResponse,
  getClientIP,
} from "../_shared/security.ts";

interface AssignmentPayload {
  incidentId: string;
  trackingCode: string;
  incidentTitle: string;
  incidentType: string;
  location?: string | null;
  region?: string | null;
  city?: string | null;
  district?: string | null;
  priority?: string | null;
  assignedToUserId: string;
  assignedByName?: string | null;
}

const ENDPOINT = "notify-incident-assigned";
const SITE_URL = "https://doorashokaab.org";

Deno.serve(async (req) => {
  const preflight = handleCorsPreflightRequest(req);
  if (preflight) return preflight;

  try {
    // Rate limit per IP - 60/min should be plenty for trigger-driven calls
    const ip = getClientIP(req);
    const rl = await checkRateLimit(ip, ENDPOINT, 60, 60);
    if (!rl.allowed) {
      return createRateLimitResponse(req, rl.retryAfterSeconds, ENDPOINT);
    }
    await incrementRateLimit(ip, ENDPOINT, 60);

    const payload = (await req.json()) as AssignmentPayload;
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
      assignedToUserId,
      assignedByName,
    } = payload;

    if (!incidentId || !assignedToUserId || !trackingCode) {
      return createErrorResponse(
        new Error("Missing required fields"),
        ENDPOINT,
        req,
        400,
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // Look up assignee
    const { data: assignee, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", assignedToUserId)
      .maybeSingle();

    if (profileError || !assignee) {
      console.warn("Assignee profile not found:", assignedToUserId, profileError);
      return createSuccessResponse(
        { ok: true, skipped: "assignee_not_found" },
        req,
      );
    }

    const displayName = assignee.full_name || assignee.email;
    const locationParts = [location, district, city, region].filter(Boolean);
    const locationStr = locationParts.length
      ? locationParts.join(", ")
      : "Not specified";
    const incidentLink = `${SITE_URL}/admin/incidents/${incidentId}`;

    // 1) Insert in-app notification (always)
    const inAppMessage = `You've been assigned incident ${trackingCode} — ${incidentTitle}`;
    const { error: notifError } = await supabaseAdmin
      .from("admin_notifications")
      .insert({
        user_id: assignedToUserId,
        incident_id: incidentId,
        type: "incident_assigned",
        title: `Incident Assigned: ${trackingCode}`,
        message: inAppMessage,
      });

    if (notifError) {
      console.error("Failed to insert in-app notification:", notifError);
    }

    // 2) Send email
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    let emailSent = false;
    let emailError: string | null = null;

    if (RESEND_API_KEY && assignee.email) {
      const safeName = escapeHtml(displayName);
      const safeTitle = escapeHtml(incidentTitle);
      const safeType = escapeHtml(String(incidentType).replace(/_/g, " "));
      const safeLocation = escapeHtml(locationStr);
      const safePriority = escapeHtml(priority || "medium");
      const safeTracking = escapeHtml(trackingCode);
      const safeAssignedBy = assignedByName
        ? escapeHtml(assignedByName)
        : null;

      const html = `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8" /></head>
        <body style="font-family: Arial, sans-serif; background:#f6f7f9; margin:0; padding:24px; color:#1a1a1a;">
          <div style="max-width:600px; margin:0 auto; background:#fff; border-radius:8px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,0.08);">
            <div style="background:#0f172a; color:#fff; padding:20px 24px;">
              <h1 style="margin:0; font-size:20px;">Incident Assigned to You</h1>
            </div>
            <div style="padding:24px;">
              <p style="margin:0 0 16px;">Hello ${safeName},</p>
              <p style="margin:0 0 16px;">
                ${safeAssignedBy ? `<strong>${safeAssignedBy}</strong> has assigned` : "You have been assigned"} a new incident on Doorasho Kaab. Please review and take action.
              </p>
              <table style="width:100%; border-collapse:collapse; margin:16px 0;">
                <tr><td style="padding:8px 0; color:#555; width:140px;">Tracking Code</td><td style="padding:8px 0;"><strong>${safeTracking}</strong></td></tr>
                <tr><td style="padding:8px 0; color:#555;">Title</td><td style="padding:8px 0;">${safeTitle}</td></tr>
                <tr><td style="padding:8px 0; color:#555;">Type</td><td style="padding:8px 0; text-transform:capitalize;">${safeType}</td></tr>
                <tr><td style="padding:8px 0; color:#555;">Location</td><td style="padding:8px 0;">${safeLocation}</td></tr>
                <tr><td style="padding:8px 0; color:#555;">Priority</td><td style="padding:8px 0; text-transform:capitalize;">${safePriority}</td></tr>
              </table>
              <div style="margin:24px 0;">
                <a href="${incidentLink}" style="display:inline-block; background:#0f172a; color:#fff; padding:12px 20px; border-radius:6px; text-decoration:none; font-weight:600;">View Incident</a>
              </div>
              <p style="margin:24px 0 0; color:#888; font-size:12px;">
                This is an automated notification from Doorasho Kaab. If you weren't expecting this assignment, please contact your administrator.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        const resendResp = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "Doorasho Kaab <support@support.doorashokaab.org>",
            to: [assignee.email],
            subject: `Incident Assigned to You: ${trackingCode}`,
            html,
          }),
        });

        if (!resendResp.ok) {
          const text = await resendResp.text();
          emailError = `Resend ${resendResp.status}: ${text}`;
          console.error(emailError);
        } else {
          emailSent = true;
        }
      } catch (err) {
        emailError = err instanceof Error ? err.message : String(err);
        console.error("Resend send error:", err);
      }
    } else {
      emailError = !RESEND_API_KEY
        ? "RESEND_API_KEY not configured"
        : "Assignee has no email";
      console.warn(emailError);
    }

    return createSuccessResponse(
      {
        ok: true,
        inAppCreated: !notifError,
        emailSent,
        emailError,
        recipient: assignee.email,
      },
      req,
    );
  } catch (err) {
    return createErrorResponse(err, ENDPOINT, req, 500);
  }
});
