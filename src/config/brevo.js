import nodemailer from "nodemailer";
import { config } from "./index.js";

export function createBrevoTransporter() {
  return nodemailer.createTransport({
    host: config.brevo.host,
    port: config.brevo.port,
    auth: {
      user: config.brevo.user,
      pass: config.brevo.password,
    },
  });
}
