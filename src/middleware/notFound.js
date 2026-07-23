import { fail } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export function notFound(req, res) {
  fail(res, `Route not found: ${req.method} ${req.originalUrl}`, HTTP_STATUS.NOT_FOUND);
}
