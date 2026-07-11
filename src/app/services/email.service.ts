import nodemailer from "nodemailer";
import { environment } from "../config/environment.js";
import { AppError } from "../errors/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";
import { logger } from "../utils/logger.js";

type EmailOptions = {
  to: string;
  subject: string;
  text: string;
};

const createTransporter = () => {
  const { host, port, user, pass } = environment.email;

  if (!host || !user || !pass) {
    throw new AppError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "SMTP configuration is missing.",
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
};

export const sendEmail = async ({ to, subject, text }: EmailOptions): Promise<void> => {
  if (
    environment.nodeEnv !== "production" &&
    (!environment.email.host || !environment.email.user || !environment.email.pass)
  ) {
    logger.info("Email delivery skipped because SMTP is not configured.", {
      to,
      subject,
      text,
    });
    return;
  }

  const transporter = createTransporter();

  await transporter.sendMail({
    from: environment.email.from || environment.email.user,
    to,
    subject,
    text,
  });
};

export const sendRegistrationOtpEmail = (to: string, otp: string): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI Email Verification OTP",
    text: `Your Project URI email verification OTP is ${otp}. It expires in 10 minutes.`,
  });
};

export const sendForgotPasswordOtpEmail = (to: string, otp: string): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI Password Reset OTP",
    text: `Your Project URI password reset OTP is ${otp}. It expires in 10 minutes.`,
  });
};

export const sendKycSubmittedEmail = (to: string): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI KYC Submitted",
    text: "Your KYC application has been submitted and is under review.",
  });
};

export const sendKycApprovedEmail = (to: string): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI KYC Approved",
    text: "Your KYC application has been approved.",
  });
};

export const sendKycRejectedEmail = (
  to: string,
  rejectionReason: string,
): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI KYC Rejected",
    text: `Your KYC application has been rejected. Reason: ${rejectionReason}`,
  });
};

export const sendAccountStatusChangedEmail = (
  to: string,
  status: string,
): Promise<void> => {
  return sendEmail({
    to,
    subject: "Project URI Account Status Changed",
    text: `Your Project URI account status has been changed to ${status}.`,
  });
};
