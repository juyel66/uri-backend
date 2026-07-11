import type {
  KycApplicationType,
  KycStatus,
  UserRole,
} from "../../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import {
  sendKycApprovedEmail,
  sendKycRejectedEmail,
} from "../../services/email.service.js";

const roleByApplicationType: Record<KycApplicationType, UserRole> = {
  TRAVELER: "TRAVELER",
  RIDER: "RIDER",
  MERCHANT: "MERCHANT",
};

export const adminKycService = {
  updateStatus: async (
    applicationId: string,
    reviewerId: string,
    status: Extract<KycStatus, "APPROVED" | "REJECTED">,
    rejectionReason?: string,
  ) => {
    const application = await prisma.kycApplication.findUnique({
      where: {
        id: applicationId,
      },
      include: {
        user: true,
      },
    });

    if (!application) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "KYC application not found.");
    }

    if (status === "REJECTED" && !rejectionReason) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        "rejectionReason is required when status is REJECTED.",
      );
    }

    const updatedApplication = await prisma.$transaction(async (tx) => {
      const updated = await tx.kycApplication.update({
        where: {
          id: application.id,
        },
        data: {
          status,
          rejectionReason: status === "REJECTED" ? rejectionReason! : null,
          reviewedById: reviewerId,
          reviewedAt: new Date(),
        },
      });

      await tx.user.update({
        where: {
          id: application.userId,
        },
        data: {
          role: status === "APPROVED" ? roleByApplicationType[application.applicationType] : "CUSTOMER",
        },
      });

      return updated;
    });

    if (status === "APPROVED") {
      await sendKycApprovedEmail(application.user.email);
    } else {
      await sendKycRejectedEmail(application.user.email, rejectionReason!);
    }

    return updatedApplication;
  },
};
