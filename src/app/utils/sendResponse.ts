import type { Response } from "express";
import type { ApiResponse } from "../interfaces/ApiResponse.js";

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  payload: ApiResponse<T>,
): void => {
  res.status(statusCode).json(payload);
};
