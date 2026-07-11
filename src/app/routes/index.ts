import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import kycRoutes from "../modules/kyc/kyc.routes.js";
import adminKycRoutes from "../modules/admin/adminKyc.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/kyc", kycRoutes);
router.use("/admin", adminKycRoutes);

export default router;
