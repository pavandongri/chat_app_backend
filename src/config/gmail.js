import nodemailer from "nodemailer";
import { config } from "./index.js";

export const gmailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.gmail.user,
    pass: config.gmail.appPassword,
  },
});
