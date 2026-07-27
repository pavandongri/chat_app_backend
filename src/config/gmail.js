import nodemailer from "nodemailer";
import { config } from "./index.js";

export const gmailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.gmail.user,
    pass: config.gmail.appPassword,
  },
  // Force IPv4: some production hosts have no outbound IPv6 route, which
  // causes ENETUNREACH when smtp.gmail.com resolves to an AAAA record.
  family: 4,
});
