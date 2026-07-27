import { AppError } from "../utils/AppError.js";
import { fail } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";
import { logger } from "../utils/logger.js";

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return fail(res, err.message, err.statusCode);
  }

  logger.error(err.stack || err.message);
  return fail(res, "Internal server error", HTTP_STATUS.INTERNAL_SERVER_ERROR);
}
