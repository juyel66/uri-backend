import type { RequestHandler } from "express";
import type { UserRole } from "../../generated/prisma/client.js";
import { prisma } from "../config/database.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate = (): RequestHandler => {
  return async (req, _res, next) => {
    try {
      const authorization = req.headers.authorization;

      if (!authorization?.startsWith("Bearer ")) {
        throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Authorization token is required.");
      }

      const token = authorization.split(" ")[1];

      if (!token) {
        throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Authorization token is required.");
      }

      const payload = verifyAccessToken(token);

      const user = await prisma.user.findUnique({
        where: {
          id: payload.userId,
        },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          isEmailVerified: true,
        },
      });

      if (!user) {
        throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid authorization token.");
      }

      if (user.status !== "ACTIVE") {
        throw new AppError(HTTP_STATUS.FORBIDDEN, "Account is not active.");
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authorize = (...roles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError(HTTP_STATUS.UNAUTHORIZED, "Authentication is required."));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError(HTTP_STATUS.FORBIDDEN, "You are not authorized for this action."));
      return;
    }

    next();
  };
};
