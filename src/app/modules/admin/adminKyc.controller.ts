import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { adminKycService } from "./adminKyc.service.js";

export const adminKycController = {
  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const applicationId = req.params.id;

    if (!applicationId || Array.isArray(applicationId)) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "KYC application ID is required.");
    }

    const application = await adminKycService.updateStatus(
      applicationId,
      req.user!.id,
      req.body.status,
      req.body.rejectionReason,
    );

    sendResponse(res, HTTP_STATUS.OK, {
      success: true,
      message: "KYC status updated successfully.",
      data: application,
    });
  }),
};
