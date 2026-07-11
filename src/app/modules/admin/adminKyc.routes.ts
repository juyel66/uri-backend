import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/authenticate.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import {
  updateKycStatusParamsSchema,
  updateKycStatusSchema,
} from "../../validations/kyc.validation.js";
import { adminKycController } from "./adminKyc.controller.js";

const router = Router();

/**
 * @openapi
 * /api/v1/admin/kyc/{id}/status:
 *   patch:
 *     tags: [Admin KYC]
 *     summary: Update KYC application status
 *     description: Approves or rejects a KYC application. Requires ADMIN or SUPER_ADMIN Bearer token authentication. APPROVED updates the user role; REJECTED keeps CUSTOMER role and requires rejectionReason.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: KYC application ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [APPROVED, REJECTED]
 *               rejectionReason:
 *                 type: string
 *                 description: Required only when status is REJECTED
 *     responses:
 *       200: { description: KYC status updated successfully }
 */
router.patch(
  "/kyc/:id/status",
  authenticate(),
  authorize("ADMIN", "SUPER_ADMIN"),
  validateRequest({
    params: updateKycStatusParamsSchema,
    body: updateKycStatusSchema,
  }),
  adminKycController.updateStatus,
);

export default router;
