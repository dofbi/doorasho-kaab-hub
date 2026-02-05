import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { sendEmail } from "../_shared/email.ts";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest, 
  createErrorResponse,
  createSuccessResponse,
  escapeHtml,
  isValidEmail 
} from "../_shared/security.ts";

interface NotificationRequest {
  reporterEmail: string;
  reporterName: string | null;
  trackingCode: string;
  incidentTitle: string;
  oldStatus: string;
  newStatus: string;
  resolution?: string;
}

const statusLabels: Record<string, string> = {
  submitted: "Submitted",
  verified: "Verified",
  assigned: "Assigned",
  investigating: "Under Investigation",
  resolved: "Resolved",
  closed: "Closed",
};

const getStatusMessage = (status: string, resolution?: string): string => {
  // Escape resolution text to prevent XSS
  const safeResolution = resolution ? escapeHtml(resolution) : '';
  
  switch (status) {
    case "verified":
      return "Your report has been verified by our team and is now in the queue for review.";
    case "assigned":
      return "Your report has been assigned to an investigator who will be looking into this matter.";
    case "investigating":
      return "Our team is actively investigating your report. We will update you as we make progress.";
    case "resolved":
      return safeResolution 
        ? `Your report has been resolved. Resolution: ${safeResolution}`
        : "Your report has been resolved. Thank you for helping improve election integrity.";
    case "closed":
      return safeResolution
        ? `Your report has been closed. Final notes: ${safeResolution}`
        : "Your report has been closed. Thank you for your contribution.";
    default:
      return "There has been an update to your report status.";
  }
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  try {
    const { 
      reporterEmail, 
      reporterName, 
      trackingCode, 
      incidentTitle,
      oldStatus,
      newStatus,
      resolution 
    }: NotificationRequest = await req.json();

    if (!reporterEmail || !trackingCode || !newStatus) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // Validate email format
    if (!isValidEmail(reporterEmail)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    const statusMessage = getStatusMessage(newStatus, resolution);
    const greeting = reporterName ? `Hello ${escapeHtml(reporterName)}` : "Hello";

    const emailResult = await sendEmail({
      to: reporterEmail,
      subject: `Update on your report ${escapeHtml(trackingCode)}: ${statusLabels[newStatus] || newStatus}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #1a365d; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">Election Monitor</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Incident Status Update</p>
          </div>
          
          <div style="border: 1px solid #e2e8f0; border-top: none; padding: 30px; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px; color: #333;">${greeting},</p>
            
            <p style="font-size: 16px; color: #333;">
              We wanted to let you know that the status of your incident report has been updated.
            </p>
            
            <div style="background-color: #f7fafc; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0;">
                <strong>Tracking Code:</strong> 
                <span style="font-family: monospace; background: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${escapeHtml(trackingCode)}</span>
              </p>
              <p style="margin: 0 0 10px 0;"><strong>Incident:</strong> ${escapeHtml(incidentTitle)}</p>
              <p style="margin: 0 0 10px 0;">
                <strong>Previous Status:</strong> ${statusLabels[oldStatus] || escapeHtml(oldStatus)}
              </p>
              <p style="margin: 0;">
                <strong>New Status:</strong> 
                <span style="color: #2563eb; font-weight: bold;">${statusLabels[newStatus] || escapeHtml(newStatus)}</span>
              </p>
            </div>
            
            <p style="font-size: 16px; color: #333; background-color: #f0f9ff; padding: 15px; border-left: 4px solid #2563eb; margin: 20px 0;">
              ${statusMessage}
            </p>
            
            <p style="font-size: 14px; color: #666;">
              You can track the progress of your report using your tracking code on our website.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              This is an automated message from the Election Monitor system.<br />
              Please do not reply to this email.
            </p>
          </div>
        </div>
      `,
    });

    if (!emailResult.success) {
      console.error("Status notification email failed:", emailResult.error);
      return new Response(
        JSON.stringify({ error: "Failed to send notification email" }),
        { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    console.log("Status notification email sent to:", reporterEmail);

    return createSuccessResponse({ success: true, message: "Notification sent successfully" }, req);
  } catch (error: unknown) {
    return createErrorResponse(error, "send-status-notification", req);
  }
};

serve(handler);
