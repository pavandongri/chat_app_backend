import "dotenv/config";

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3000,
  databaseUrl: required("DATABASE_URL"),
  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  // resend: {
  //   apiKey: process.env.RESEND_API_KEY,
  //   fromEmail: process.env.RESEND_FROM_EMAIL || "Chat App <onboarding@resend.dev>",
  // },
  gmail: {
    user: required("GMAIL_USER"),
    appPassword: required("GMAIL_APP_PASSWORD"),
    fromEmail: process.env.GMAIL_FROM_EMAIL || `Chat App <${process.env.GMAIL_USER}>`,
  },
  s3: {
    region: process.env.AWS_REGION,
    bucket: process.env.AWS_S3_BUCKET,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};
