import * as authService from "./auth.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isValidEmail, isNonEmptyString } from "../../utils/validators.js";

export const signup = asyncHandler(async (req, res) => {
  const { username, name, gender, email, password } = req.body;

  if (!isNonEmptyString(username)) throw new AppError("username is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(name)) throw new AppError("name is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(gender)) throw new AppError("gender is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);
  if (!isValidEmail(email.trim())) throw new AppError("email must be a valid email address", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(password)) throw new AppError("password is required", HTTP_STATUS.BAD_REQUEST);
  if (password.length < 8) throw new AppError("password must be at least 8 characters", HTTP_STATUS.BAD_REQUEST);

  const user = await authService.signup({
    username: username.trim(),
    name: name.trim(),
    gender: gender.trim(),
    email: email.trim(),
    password,
  });

  success(res, user, "Signup successful. Please verify your email.", HTTP_STATUS.CREATED);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(otp)) throw new AppError("otp is required", HTTP_STATUS.BAD_REQUEST);

  await authService.verifyEmail({ email: email.trim(), otp: otp.trim() });

  success(res, null, "Email verified successfully");
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);

  await authService.resendOtp({ email: email.trim() });

  success(res, null, "OTP resent successfully");
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(password)) throw new AppError("password is required", HTTP_STATUS.BAD_REQUEST);

  const result = await authService.login({ email: email.trim(), password });

  success(res, result, "Login successful");
});

export const logout = asyncHandler(async (req, res) => {
  success(res, null, "Logged out successfully");
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);

  await authService.forgotPassword({ email: email.trim() });

  success(res, null, "Password reset OTP sent");
});

export const verifyResetOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(otp)) throw new AppError("otp is required", HTTP_STATUS.BAD_REQUEST);

  await authService.verifyResetOtp({ email: email.trim(), otp: otp.trim() });

  success(res, null, "OTP verified");
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!isNonEmptyString(email)) throw new AppError("email is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(otp)) throw new AppError("otp is required", HTTP_STATUS.BAD_REQUEST);
  if (!isNonEmptyString(newPassword)) throw new AppError("newPassword is required", HTTP_STATUS.BAD_REQUEST);
  if (newPassword.length < 8) throw new AppError("newPassword must be at least 8 characters", HTTP_STATUS.BAD_REQUEST);

  await authService.resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });

  success(res, null, "Password reset successfully");
});
