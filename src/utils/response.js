import { HTTP_STATUS } from "../constants/httpStatus.js";

export function success(res, data = null, message = "Success", statusCode = HTTP_STATUS.OK) {
  return res.status(statusCode).json({ success: true, message, data });
}

export function fail(res, message = "Something went wrong", statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR) {
  return res.status(statusCode).json({ success: false, message, data: null });
}
