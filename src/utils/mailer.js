// import { resend } from "../config/resend.js";
// import { createGmailTransporter } from "../config/gmail.js";
import { createBrevoTransporter } from "../config/brevo.js";
import { config } from "../config/index.js";
import { logger } from "./logger.js";

export async function sendEmail({ to, subject, html }) {
  // const { error } = await resend.emails.send({
  //   from: config.resend.fromEmail,
  //   to,
  //   subject,
  //   html,
  // });

  // if (error) {
  //   throw new Error(`Failed to send email: ${error.message}`);
  // }

  // const gmailTransporter = await createGmailTransporter();
  // await gmailTransporter.sendMail({
  //   from: config.gmail.fromEmail,
  //   to,
  //   subject,
  //   html,
  // });

  logger.info(`Sending email: subject="${subject}"`);

  try {
    const transporter = createBrevoTransporter();
    await transporter.sendMail({
      from: config.brevo.fromEmail,
      to,
      subject,
      html,
    });
    logger.info(`Email sent: subject="${subject}"`);
  } catch (error) {
    throw new Error(`Failed to send email: ${error.message}`, { cause: error });
  }
}
