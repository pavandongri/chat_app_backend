import * as userRepository from "../../repositories/user.repository.js";
import * as otpRepository from "./otp.repository.js";
import { hashValue, compareValue } from "../../utils/hash.js";
import { generateOtp } from "../../utils/otp.js";
import { sendEmail } from "../../utils/mailer.js";
import { signAccessToken } from "../../utils/jwt.js";
import { AppError } from "../../utils/AppError.js";
import { logger } from "../../utils/logger.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { OTP_PURPOSE } from "../../constants/status.js";
import { OTP_EXPIRY_MINUTES, OTP_RESEND_COOLDOWN_SECONDS } from "../../constants/otp.js";

const OTP_EMAIL_COPY = {
  [OTP_PURPOSE.EMAIL_VERIFICATION]: { subject: "Your verification code", label: "verification code" },
  [OTP_PURPOSE.PASSWORD_RESET]: { subject: "Your password reset code", label: "password reset code" },
};

async function assertCanIssueOtp(userId, purpose) {
  const latest = await otpRepository.findLatestByUserAndPurpose(userId, purpose);
  if (!latest) return;

  const secondsSinceLastOtp = (Date.now() - latest.createdAt.getTime()) / 1000;
  if (secondsSinceLastOtp < OTP_RESEND_COOLDOWN_SECONDS) {
    const waitSeconds = Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastOtp);
    throw new AppError(`Please wait ${waitSeconds}s before requesting another OTP`, HTTP_STATUS.TOO_MANY_REQUESTS);
  }
}

async function issueOtp(user, purpose) {
  await otpRepository.invalidateActiveByUserAndPurpose(user.id, purpose);

  const otp = generateOtp();
  const otpHash = await hashValue(otp);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await otpRepository.createOtp({ userId: user.id, otpHash, purpose, expiresAt });

  const { subject, label } = OTP_EMAIL_COPY[purpose];

  try {
    await sendEmail({
      to: user.email,
      subject,
      html: `<p>Your ${label} is <strong>${otp}</strong>. It expires in ${OTP_EXPIRY_MINUTES} minutes.</p>`,
    });
  } catch (err) {
    logger.error(`Failed to send OTP email (userId=${user.id}, purpose=${purpose}): ${err.message}`);
  }
}

async function assertValidOtp(userId, purpose, otp) {
  const record = await otpRepository.findLatestByUserAndPurpose(userId, purpose);
  if (!record || record.consumedAt) {
    throw new AppError("Invalid OTP", HTTP_STATUS.UNPROCESSABLE_ENTITY);
  }
  if (record.expiresAt < new Date()) {
    throw new AppError("OTP expired", HTTP_STATUS.UNPROCESSABLE_ENTITY);
  }
  if (!(await compareValue(otp, record.otpHash))) {
    throw new AppError("Invalid OTP", HTTP_STATUS.UNPROCESSABLE_ENTITY);
  }
  return record;
}

export async function signup({ username, name, gender, email, password }) {
  const existingByEmail = await userRepository.findByEmail(email);
  if (existingByEmail?.isEmailVerified) {
    throw new AppError("Email already in use", HTTP_STATUS.CONFLICT);
  }

  const existingByUsername = await userRepository.findByUsername(username);
  if (existingByUsername && existingByUsername.id !== existingByEmail?.id) {
    throw new AppError("Username already taken", HTTP_STATUS.CONFLICT);
  }

  const passwordHash = await hashValue(password);

  let user;
  if (existingByEmail) {
    await assertCanIssueOtp(existingByEmail.id, OTP_PURPOSE.EMAIL_VERIFICATION);
    user = await userRepository.updateProfile(existingByEmail.id, { username, name, gender, passwordHash });
    logger.info(`Unverified user re-submitted signup: userId=${user.id}`);
  } else {
    user = await userRepository.createUser({ username, name, gender, email, passwordHash });
    logger.info(`User created: userId=${user.id}`);
  }

  await issueOtp(user, OTP_PURPOSE.EMAIL_VERIFICATION);

  return { id: user.id, username: user.username, email: user.email };
}

export async function verifyEmail({ email, otp }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  if (user.isEmailVerified) {
    throw new AppError("Email already verified", HTTP_STATUS.CONFLICT);
  }

  const record = await assertValidOtp(user.id, OTP_PURPOSE.EMAIL_VERIFICATION, otp);

  await otpRepository.markConsumed(record.id);
  await userRepository.markEmailVerified(user.id);
  logger.info(`Email verified: userId=${user.id}`);
}

export async function resendOtp({ email }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  if (user.isEmailVerified) {
    throw new AppError("Email already verified", HTTP_STATUS.CONFLICT);
  }

  await assertCanIssueOtp(user.id, OTP_PURPOSE.EMAIL_VERIFICATION);
  await issueOtp(user, OTP_PURPOSE.EMAIL_VERIFICATION);
  logger.info(`OTP resent: userId=${user.id}`);
}

export async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED);
  }
  if (!user.isEmailVerified) {
    throw new AppError("Please verify your email before logging in", HTTP_STATUS.FORBIDDEN);
  }
  if (!(await compareValue(password, user.passwordHash))) {
    throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED);
  }

  const token = signAccessToken(user);
  logger.info(`User logged in: userId=${user.id}`);

  return {
    token,
    user: { id: user.id, username: user.username, name: user.name, email: user.email },
  };
}

export async function forgotPassword({ email }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  await assertCanIssueOtp(user.id, OTP_PURPOSE.PASSWORD_RESET);
  await issueOtp(user, OTP_PURPOSE.PASSWORD_RESET);
  logger.info(`Password reset requested: userId=${user.id}`);
}

export async function verifyResetOtp({ email, otp }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  await assertValidOtp(user.id, OTP_PURPOSE.PASSWORD_RESET, otp);
}

export async function resetPassword({ email, otp, newPassword }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  const record = await assertValidOtp(user.id, OTP_PURPOSE.PASSWORD_RESET, otp);

  const passwordHash = await hashValue(newPassword);
  await userRepository.updatePassword(user.id, passwordHash);
  await otpRepository.markConsumed(record.id);
  logger.info(`Password reset completed: userId=${user.id}`);
}
