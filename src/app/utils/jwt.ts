import jwt from "jsonwebtoken";
import type { Secret, SignOptions } from "jsonwebtoken";
import { environment } from "../config/environment.js";

export type JwtPayload = {
  userId: string;
  role: string;
};

export const signAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, environment.jwt.accessSecret as Secret, {
    expiresIn: environment.jwt.accessExpiresIn,
  } as SignOptions);
};

export const signRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, environment.jwt.refreshSecret as Secret, {
    expiresIn: `${environment.jwt.refreshExpiresInDays}d`,
  } as SignOptions);
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, environment.jwt.accessSecret as Secret) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, environment.jwt.refreshSecret as Secret) as JwtPayload;
};
