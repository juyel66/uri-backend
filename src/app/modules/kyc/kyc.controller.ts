import type { Request, Response } from "express";
import type { KycApplicationType } from "../../../generated/prisma/client.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { kycService } from "./kyc.service.js";

const getUploadedFilePath = (
  files: Request["files"],
  fieldName: "nidFront" | "nidBack" | "selfie",
): string => {
  const fileMap = files as Record<string, Express.Multer.File[]> | undefined;
  const file = fileMap?.[fieldName]?.[0];

  if (!file) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, `${fieldName} file is required.`);
  }

  return file.path;
};

const applyForRole = (applicationType: KycApplicationType) =>
  asyncHandler(async (req: Request, res: Response) => {
    const application = await kycService.apply({
      userId: req.user!.id,
      applicationType,
      fullName: req.body.fullName,
      dateOfBirth: req.body.dateOfBirth,
      nidNumber: req.body.nidNumber,
      phone: req.body.phone,
      email: req.body.email,
      presentAddress: req.body.presentAddress,
      permanentAddress: req.body.permanentAddress,
      nidFrontPath: getUploadedFilePath(req.files, "nidFront"),
      nidBackPath: getUploadedFilePath(req.files, "nidBack"),
      selfiePath: getUploadedFilePath(req.files, "selfie"),
    });

    sendResponse(res, HTTP_STATUS.CREATED, {
      success: true,
      message: "KYC application submitted successfully.",
      data: application,
    });
  });

export const kycController = {
  applyTraveler: applyForRole("TRAVELER"),
  applyRider: applyForRole("RIDER"),
  applyMerchant: applyForRole("MERCHANT"),
};
