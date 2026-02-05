// Shared SMTP email utility using denomailer with Resend's SMTP server
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export interface EmailResult {
  success: boolean;
  error?: string;
}

/**
 * Send an email using SMTP via Resend's SMTP server.
 * Uses the existing RESEND_API_KEY as the SMTP password.
 */
export async function sendEmail(options: EmailOptions): Promise<EmailResult> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  
  if (!apiKey) {
    console.error("RESEND_API_KEY not configured");
    return { success: false, error: "Email service not configured" };
  }

  const client = new SMTPClient({
    connection: {
      hostname: "smtp.resend.com",
      port: 465,
      tls: true,
      auth: {
        username: "resend",
        password: apiKey,
      },
    },
  });

  try {
    const toAddresses = Array.isArray(options.to) ? options.to : [options.to];
    
    await client.send({
      from: options.from || "Doorasho Kaab <support@doorashokaab.org>",
      to: toAddresses,
      subject: options.subject,
      html: options.html,
    });

    await client.close();
    
    console.log(`Email sent successfully to: ${toAddresses.join(", ")}`);
    return { success: true };
  } catch (error) {
    console.error("SMTP email error:", error);
    
    // Make sure to close the connection even on error
    try {
      await client.close();
    } catch {
      // Ignore close errors
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to send email" 
    };
  }
}
