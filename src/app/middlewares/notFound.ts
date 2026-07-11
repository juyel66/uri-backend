import type { RequestHandler } from "express";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export const notFound: RequestHandler = (req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: `Route ${req.originalUrl} not found.`,
  });
};
