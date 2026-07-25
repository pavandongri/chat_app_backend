import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new AppError("Only image files are allowed", HTTP_STATUS.BAD_REQUEST));
    }
    cb(null, true);
  },
});

export function uploadAvatarImage(req, res, next) {
  avatarUpload.single("avatar")(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError("Image must be 5MB or smaller", HTTP_STATUS.BAD_REQUEST));
    }
    next(err instanceof AppError ? err : new AppError(err.message, HTTP_STATUS.BAD_REQUEST));
  });
}
