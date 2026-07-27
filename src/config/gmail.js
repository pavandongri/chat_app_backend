// Gmail SMTP only listens on ports 25/465/587, all of which Render blocks
// on free-tier web services (see the Brevo transporter in ./brevo.js, used
// on port 2525 instead). Left here in case this ever moves to a paid plan
// or a host that doesn't block those ports.

// import dns from "node:dns/promises";
// import nodemailer from "nodemailer";
// import { config } from "./index.js";

// const SMTP_HOST = "smtp.gmail.com";
// const SMTP_PORT = 465;

// // nodemailer's own DNS resolution (as of v9.x) resolves both A and AAAA
// // records for the host and picks one at random, which fails with
// // ENETUNREACH on hosts (e.g. Render) that have no real outbound IPv6 route.
// // Resolving the IPv4 address ourselves and passing it as a literal IP
// // bypasses that logic entirely, while `tls.servername` keeps certificate
// // validation pointed at the real hostname.
// export async function createGmailTransporter() {
//   const [ipv4Address] = await dns.resolve4(SMTP_HOST);

//   return nodemailer.createTransport({
//     host: ipv4Address,
//     port: SMTP_PORT,
//     secure: true,
//     auth: {
//       user: config.gmail.user,
//       pass: config.gmail.appPassword,
//     },
//     tls: {
//       servername: SMTP_HOST,
//     },
//   });
// }
