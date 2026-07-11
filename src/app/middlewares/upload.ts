import path from "node:path";
import multer from "multer";
import { environment } from "../config/environment.js";
import { AppError } from "../errors/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, path.join(environment.uploadDir, "kyc"));
  },
  filename: (_req, file, callback) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "-");
    callback(null, `${Date.now()}-${safeName}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.mimetype)) {
      callback(
        new AppError(
          HTTP_STATUS.BAD_REQUEST,
          "Only JPEG, PNG, WEBP, and PDF files are allowed.",
        ),
      );
      return;
    }

    callback(null, true);
  },
});
