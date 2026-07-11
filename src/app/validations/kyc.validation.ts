import { z } from "zod";

export const kycApplicationSchema = z.object({
  fullName: z.string().trim().min(2),
  dateOfBirth: z.string().trim().refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "dateOfBirth must be a valid date.",
  }),
  nidNumber: z.string().trim().min(4),
  phone: z.string().trim().min(6).max(20),
  email: z.string().trim().toLowerCase().email(),
  presentAddress: z.string().trim().min(5),
  permanentAddress: z.string().trim().min(5),
});

export const updateKycStatusParamsSchema = z.object({
  id: z.string().min(1),
});

export const updateKycStatusSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED"]),
    rejectionReason: z.string().trim().optional(),
  })
  .superRefine((data, context) => {
    if (data.status === "REJECTED" && !data.rejectionReason) {
      context.addIssue({
        code: "custom",
        path: ["rejectionReason"],
        message: "rejectionReason is required when status is REJECTED.",
      });
    }
  });
