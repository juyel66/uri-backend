import { createHash, randomInt } from "node:crypto";

export const hashValue = (value: string): string => {
  return createHash("sha256").update(value).digest("hex");
};

export const generateOtp = (): string => {
  return String(randomInt(100000, 1000000));
};
