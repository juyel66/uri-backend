import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { authService } from "./auth.service.js";

const setRefreshTokenCookie = (res: Response, refreshToken: string): void => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
};

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    await authService.register(req.body);

    sendResponse(res, HTTP_STATUS.CREATED, {
      success: true,
      message: "Registration successful. Please verify your email.",
    });
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    await authService.verifyEmail(req.body.email, req.body.otp);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Email verified successfully.",
    });
  }),

  resendEmailVerificationOtp: asyncHandler(async (req: Request, res: Response) => {
    await authService.resendEmailVerificationOtp(req.body.email);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Email verification OTP sent successfully.",
    });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const tokens = await authService.login(req.body);
    setRefreshTokenCookie(res, tokens.refreshToken);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Login successful.",
      data: tokens,
    });
  }),

  refreshToken: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Refresh token is required.");
    }

    const tokens = await authService.refreshToken(refreshToken);
    setRefreshTokenCookie(res, tokens.refreshToken);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Token refreshed successfully.",
      data: tokens,
    });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Refresh token is required.");
    }

    await authService.logout(refreshToken);
    res.clearCookie("refreshToken");

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Logout successful.",
    });
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.forgotPassword(req.body.email);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Forgot password OTP sent successfully.",
    });
  }),

  verifyForgotPasswordOtp: asyncHandler(async (req: Request, res: Response) => {
    await authService.verifyForgotPasswordOtp(req.body.email, req.body.otp);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Forgot password OTP verified successfully.",
    });
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.resetPassword(req.body.email, req.body.otp, req.body.newPassword);

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Password reset successful.",
    });
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.changePassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword,
    );

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "Password changed successfully.",
    });
  }),
};
