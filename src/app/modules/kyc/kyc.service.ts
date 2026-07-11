import type { KycApplicationType } from "../../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import { sendKycSubmittedEmail } from "../../services/email.service.js";

type KycApplicationInput = {
  userId: string;
  applicationType: KycApplicationType;
  fullName: string;
  dateOfBirth: string;
  nidNumber: string;
  phone: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  nidFrontPath: string;
  nidBackPath: string;
  selfiePath: string;
};

export const kycService = {
  apply: async (payload: KycApplicationInput) => {
    const existingApplication = await prisma.kycApplication.findFirst({
      where: {
        userId: payload.userId,
        applicationType: payload.applicationType,
        status: {
          in: ["UNDER_REVIEW", "APPROVED"],
        },
      },
    });

    if (existingApplication) {
      throw new AppError(
        HTTP_STATUS.CONFLICT,
        "A KYC application for this role is already submitted or approved.",
      );
    }

    const application = await prisma.kycApplication.create({
      data: {
        userId: payload.userId,
        applicationType: payload.applicationType,
        fullName: payload.fullName,
        dateOfBirth: new Date(payload.dateOfBirth),
        nidNumber: payload.nidNumber,
        phone: payload.phone,
        email: payload.email,
        presentAddress: payload.presentAddress,
        permanentAddress: payload.permanentAddress,
        nidFrontPath: payload.nidFrontPath,
        nidBackPath: payload.nidBackPath,
        selfiePath: payload.selfiePath,
      },
    });

    await sendKycSubmittedEmail(payload.email);

    return application;
  },
};
