import { resend } from "../config/resend.js";
import { config } from "../config/index.js";

export async function sendEmail({ to, subject, html }) {
  const { error } = await resend.emails.send({
    from: config.resend.fromEmail,
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
}
