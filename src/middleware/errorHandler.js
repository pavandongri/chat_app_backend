import { AppError } from "../utils/AppError.js";
import { fail } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return fail(res, err.message, err.statusCode);
  }

  console.error(err);
  return fail(res, "Internal server error", HTTP_STATUS.INTERNAL_SERVER_ERROR);
}
