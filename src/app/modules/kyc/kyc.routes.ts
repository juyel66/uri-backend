import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { upload } from "../../middlewares/upload.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { kycApplicationSchema } from "../../validations/kyc.validation.js";
import { kycController } from "./kyc.controller.js";

const router = Router();

const kycUpload = upload.fields([
  { name: "nidFront", maxCount: 1 },
  { name: "nidBack", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]);

/**
 * @openapi
 * /api/v1/kyc/apply/traveler:
 *   post:
 *     tags: [KYC]
 *     summary: Apply to become a traveler
 *     description: Submits a manual KYC application for TRAVELER role approval. Requires Bearer token authentication and multipart/form-data.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [fullName, dateOfBirth, nidNumber, phone, email, presentAddress, permanentAddress, nidFront, nidBack, selfie]
 *             properties:
 *               fullName: { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               nidNumber: { type: string }
 *               phone: { type: string }
 *               email: { type: string, format: email }
 *               presentAddress: { type: string }
 *               permanentAddress: { type: string }
 *               nidFront: { type: string, format: binary }
 *               nidBack: { type: string, format: binary }
 *               selfie: { type: string, format: binary }
 *     responses:
 *       201: { description: KYC application submitted successfully }
 */
router.post(
  "/apply/traveler",
  authenticate(),
  kycUpload,
  validateRequest({ body: kycApplicationSchema }),
  kycController.applyTraveler,
);

/**
 * @openapi
 * /api/v1/kyc/apply/rider:
 *   post:
 *     tags: [KYC]
 *     summary: Apply to become a rider
 *     description: Submits a manual KYC application for RIDER role approval. Requires Bearer token authentication and multipart/form-data.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [fullName, dateOfBirth, nidNumber, phone, email, presentAddress, permanentAddress, nidFront, nidBack, selfie]
 *             properties:
 *               fullName: { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               nidNumber: { type: string }
 *               phone: { type: string }
 *               email: { type: string, format: email }
 *               presentAddress: { type: string }
 *               permanentAddress: { type: string }
 *               nidFront: { type: string, format: binary }
 *               nidBack: { type: string, format: binary }
 *               selfie: { type: string, format: binary }
 *     responses:
 *       201: { description: KYC application submitted successfully }
 */
router.post(
  "/apply/rider",
  authenticate(),
  kycUpload,
  validateRequest({ body: kycApplicationSchema }),
  kycController.applyRider,
);

/**
 * @openapi
 * /api/v1/kyc/apply/merchant:
 *   post:
 *     tags: [KYC]
 *     summary: Apply to become a merchant
 *     description: Submits a manual KYC application for MERCHANT role approval. Requires Bearer token authentication and multipart/form-data.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [fullName, dateOfBirth, nidNumber, phone, email, presentAddress, permanentAddress, nidFront, nidBack, selfie]
 *             properties:
 *               fullName: { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               nidNumber: { type: string }
 *               phone: { type: string }
 *               email: { type: string, format: email }
 *               presentAddress: { type: string }
 *               permanentAddress: { type: string }
 *               nidFront: { type: string, format: binary }
 *               nidBack: { type: string, format: binary }
 *               selfie: { type: string, format: binary }
 *     responses:
 *       201: { description: KYC application submitted successfully }
 */
router.post(
  "/apply/merchant",
  authenticate(),
  kycUpload,
  validateRequest({ body: kycApplicationSchema }),
  kycController.applyMerchant,
);

export default router;
