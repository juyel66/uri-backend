import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyForgotPasswordOtpSchema,
} from "../../validations/auth.validation.js";
import { authController } from "./auth.controller.js";

const router = Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Register a new customer account
 *     description: Creates a CUSTOMER user, generates an email verification OTP, stores it with expiry, and sends it by email. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, phone, password, confirmPassword]
 *             properties:
 *               fullName: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               password: { type: string, format: password }
 *               confirmPassword: { type: string, format: password }
 *     responses:
 *       201: { description: Registration successful }
 */
router.post("/register", validateRequest({ body: registerSchema }), authController.register);

/**
 * @openapi
 * /api/v1/auth/verify-email:
 *   post:
 *     tags: [Authentication]
 *     summary: Verify registration email OTP
 *     description: Verifies a 6 digit email OTP and activates the account. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email: { type: string, format: email }
 *               otp: { type: string, minLength: 6, maxLength: 6 }
 *     responses:
 *       200: { description: Email verified successfully }
 */
router.post(
  "/verify-email",
  validateRequest({ body: verifyEmailSchema }),
  authController.verifyEmail,
);

/**
 * @openapi
 * /api/v1/auth/resend-email-otp:
 *   post:
 *     tags: [Authentication]
 *     summary: Resend email verification OTP
 *     description: Resends a registration OTP with cooldown and maximum resend protection. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: OTP sent successfully }
 */
router.post(
  "/resend-email-otp",
  validateRequest({ body: forgotPasswordSchema }),
  authController.resendEmailVerificationOtp,
);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Login with email or phone
 *     description: Authenticates an ACTIVE, email-verified user using identifier plus password and returns access and refresh tokens. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [identifier, password]
 *             properties:
 *               identifier: { type: string, description: Email address or phone number }
 *               password: { type: string, format: password }
 *     responses:
 *       200: { description: Login successful }
 */
router.post("/login", validateRequest({ body: loginSchema }), authController.login);

/**
 * @openapi
 * /api/v1/auth/refresh-token:
 *   post:
 *     tags: [Authentication]
 *     summary: Rotate refresh token
 *     description: Validates a refresh token from JSON body or httpOnly cookie, revokes it, stores the replacement token hash, and returns a new token pair. Authentication is not required.
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string, description: Optional when refreshToken cookie is present }
 *     responses:
 *       200: { description: Token refreshed successfully }
 */
router.post(
  "/refresh-token",
  validateRequest({ body: refreshTokenSchema }),
  authController.refreshToken,
);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Logout
 *     description: Invalidates the supplied refresh token from JSON body or httpOnly cookie. Authentication is not required when the refresh token is supplied.
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string, description: Optional when refreshToken cookie is present }
 *     responses:
 *       200: { description: Logout successful }
 */
router.post("/logout", validateRequest({ body: logoutSchema }), authController.logout);

/**
 * @openapi
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Request forgot password OTP
 *     description: Generates and emails a forgot password OTP. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: Forgot password OTP sent successfully }
 */
router.post(
  "/forgot-password",
  validateRequest({ body: forgotPasswordSchema }),
  authController.forgotPassword,
);

/**
 * @openapi
 * /api/v1/auth/verify-forgot-password-otp:
 *   post:
 *     tags: [Authentication]
 *     summary: Verify forgot password OTP
 *     description: Verifies a 6 digit forgot password OTP. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email: { type: string, format: email }
 *               otp: { type: string, minLength: 6, maxLength: 6 }
 *     responses:
 *       200: { description: OTP verified successfully }
 */
router.post(
  "/verify-forgot-password-otp",
  validateRequest({ body: verifyForgotPasswordOtpSchema }),
  authController.verifyForgotPasswordOtp,
);

/**
 * @openapi
 * /api/v1/auth/reset-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Reset password
 *     description: Resets password using a verified forgot password OTP and revokes active refresh tokens. Authentication is not required.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp, newPassword, confirmPassword]
 *             properties:
 *               email: { type: string, format: email }
 *               otp: { type: string, minLength: 6, maxLength: 6 }
 *               newPassword: { type: string, format: password }
 *               confirmPassword: { type: string, format: password }
 *     responses:
 *       200: { description: Password reset successful }
 */
router.post(
  "/reset-password",
  validateRequest({ body: resetPasswordSchema }),
  authController.resetPassword,
);

/**
 * @openapi
 * /api/v1/auth/change-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Change password
 *     description: Changes the authenticated user's password and revokes active refresh tokens. Requires Bearer token authentication.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword, confirmPassword]
 *             properties:
 *               currentPassword: { type: string, format: password }
 *               newPassword: { type: string, format: password }
 *               confirmPassword: { type: string, format: password }
 *     responses:
 *       200: { description: Password changed successfully }
 */
router.post(
  "/change-password",
  authenticate(),
  validateRequest({ body: changePasswordSchema }),
  authController.changePassword,
);

export default router;
