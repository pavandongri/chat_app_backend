import { resend } from "../config/resend.js";

export async function sendEmail({ to, subject, html }) {
  const { error } = await resend.emails.send({
    from: "Chat App <onboarding@resend.dev>",
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
}
