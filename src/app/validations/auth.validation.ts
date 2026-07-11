import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character.");

const emailSchema = z.string().trim().toLowerCase().email();
const phoneSchema = z.string().trim().min(6).max(20);
const otpSchema = z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits.");

const confirmPasswords = <
  T extends {
    password?: string;
    newPassword?: string;
    confirmPassword: string;
  },
>(
  data: T,
) => (data.password ?? data.newPassword) === data.confirmPassword;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(confirmPasswords, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const logoutSchema = refreshTokenSchema;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const verifyForgotPasswordOtpSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
});

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    otp: otpSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(confirmPasswords, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(confirmPasswords, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
