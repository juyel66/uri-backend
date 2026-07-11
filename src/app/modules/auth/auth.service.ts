import type { User } from "../../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { AppError } from "../../errors/AppError.js";
import { comparePassword, hashPassword } from "../../utils/password.js";
import { generateOtp, hashValue } from "../../utils/crypto.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";
import {
  sendForgotPasswordOtpEmail,
  sendRegistrationOtpEmail,
} from "../../services/email.service.js";
import { environment } from "../../config/environment.js";

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_RESENDS = 5;
const RESEND_COOLDOWN_SECONDS = 60;

type RegisterInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

type LoginInput = {
  identifier: string;
  password: string;
};

const getOtpExpiry = (): Date => {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
};

const getRefreshTokenExpiry = (): Date => {
  return new Date(
    Date.now() + environment.jwt.refreshExpiresInDays * 24 * 60 * 60 * 1000,
  );
};

const issueTokens = async (user: Pick<User, "id" | "role">) => {
  const payload = {
    userId: user.id,
    role: user.role,
  };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashValue(refreshToken),
      expiresAt: getRefreshTokenExpiry(),
    },
  });

  return {
    accessToken,
    refreshToken,
  };
};

const createOtp = async (
  userId: string,
  email: string,
  purpose: "EMAIL_VERIFICATION" | "FORGOT_PASSWORD",
) => {
  const otp = generateOtp();

  await prisma.otp.create({
    data: {
      userId,
      email,
      purpose,
      codeHash: hashValue(otp),
      expiresAt: getOtpExpiry(),
    },
  });

  return otp;
};

const findLatestOtp = async (
  email: string,
  purpose: "EMAIL_VERIFICATION" | "FORGOT_PASSWORD",
) => {
  return prisma.otp.findFirst({
    where: {
      email,
      purpose,
      verifiedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const verifyOtpOrThrow = async (
  email: string,
  otp: string,
  purpose: "EMAIL_VERIFICATION" | "FORGOT_PASSWORD",
) => {
  const storedOtp = await findLatestOtp(email, purpose);

  if (!storedOtp) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid or expired OTP.");
  }

  if (storedOtp.expiresAt.getTime() < Date.now()) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, "OTP has expired.");
  }

  if (storedOtp.attempts >= MAX_OTP_ATTEMPTS) {
    throw new AppError(HTTP_STATUS.FORBIDDEN, "Maximum OTP attempts exceeded.");
  }

  const isValid = storedOtp.codeHash === hashValue(otp);

  if (!isValid) {
    await prisma.otp.update({
      where: {
        id: storedOtp.id,
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
    throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid OTP.");
  }

  return storedOtp;
};

const resendOtp = async (
  email: string,
  purpose: "EMAIL_VERIFICATION" | "FORGOT_PASSWORD",
) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, "User not found.");
  }

  const latestOtp = await findLatestOtp(email, purpose);

  if (latestOtp) {
    if (latestOtp.resendCount >= MAX_OTP_RESENDS) {
      throw new AppError(HTTP_STATUS.FORBIDDEN, "Maximum OTP resend limit exceeded.");
    }

    const cooldownEndsAt =
      latestOtp.lastSentAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000;

    if (cooldownEndsAt > Date.now()) {
      throw new AppError(
        HTTP_STATUS.BAD_REQUEST,
        "Please wait before requesting another OTP.",
      );
    }

    await prisma.otp.update({
      where: {
        id: latestOtp.id,
      },
      data: {
        resendCount: {
          increment: 1,
        },
        verifiedAt: new Date(),
      },
    });
  }

  const otp = await createOtp(user.id, user.email, purpose);

  if (purpose === "EMAIL_VERIFICATION") {
    await sendRegistrationOtpEmail(user.email, otp);
  } else {
    await sendForgotPasswordOtpEmail(user.email, otp);
  }
};

export const authService = {
  register: async (payload: RegisterInput) => {
    const existingEmail = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    if (existingEmail) {
      throw new AppError(HTTP_STATUS.CONFLICT, "Email is already registered.");
    }

    const existingPhone = await prisma.user.findUnique({
      where: {
        phone: payload.phone,
      },
    });

    if (existingPhone) {
      throw new AppError(HTTP_STATUS.CONFLICT, "Phone is already registered.");
    }

    const password = await hashPassword(payload.password);

    const user = await prisma.user.create({
      data: {
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        password,
      },
    });

    const otp = await createOtp(user.id, user.email, "EMAIL_VERIFICATION");
    await sendRegistrationOtpEmail(user.email, otp);
  },

  verifyEmail: async (email: string, otp: string) => {
    const storedOtp = await verifyOtpOrThrow(email, otp, "EMAIL_VERIFICATION");

    await prisma.$transaction([
      prisma.otp.update({
        where: {
          id: storedOtp.id,
        },
        data: {
          verifiedAt: new Date(),
        },
      }),
      prisma.user.update({
        where: {
          id: storedOtp.userId,
        },
        data: {
          isEmailVerified: true,
          status: "ACTIVE",
        },
      }),
    ]);
  },

  resendEmailVerificationOtp: async (email: string) => {
    await resendOtp(email, "EMAIL_VERIFICATION");
  },

  login: async ({ identifier, password }: LoginInput) => {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { phone: identifier }],
      },
    });

    if (!user) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid credentials.");
    }

    const passwordMatches = await comparePassword(password, user.password);

    if (!passwordMatches) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid credentials.");
    }

    if (!user.isEmailVerified || user.status === "PENDING_EMAIL_VERIFICATION") {
      throw new AppError(HTTP_STATUS.FORBIDDEN, "Email verification is required.");
    }

    if (user.status !== "ACTIVE") {
      throw new AppError(HTTP_STATUS.FORBIDDEN, "Account is not active.");
    }

    return issueTokens(user);
  },

  refreshToken: async (refreshToken: string) => {
    const payload = verifyRefreshToken(refreshToken);
    const tokenHash = hashValue(refreshToken);

    const storedToken = await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },
      include: {
        user: true,
      },
    });

    if (
      !storedToken ||
      storedToken.revokedAt ||
      storedToken.expiresAt.getTime() < Date.now()
    ) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid refresh token.");
    }

    if (storedToken.userId !== payload.userId || storedToken.user.status !== "ACTIVE") {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid refresh token.");
    }

    const tokens = await issueTokens(storedToken.user);

    await prisma.refreshToken.update({
      where: {
        id: storedToken.id,
      },
      data: {
        revokedAt: new Date(),
        replacedByToken: hashValue(tokens.refreshToken),
      },
    });

    return tokens;
  },

  logout: async (refreshToken: string) => {
    await prisma.refreshToken.updateMany({
      where: {
        tokenHash: hashValue(refreshToken),
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  },

  forgotPassword: async (email: string) => {
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "User not found.");
    }

    const otp = await createOtp(user.id, user.email, "FORGOT_PASSWORD");
    await sendForgotPasswordOtpEmail(user.email, otp);
  },

  verifyForgotPasswordOtp: async (email: string, otp: string) => {
    await verifyOtpOrThrow(email, otp, "FORGOT_PASSWORD");
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const storedOtp = await verifyOtpOrThrow(email, otp, "FORGOT_PASSWORD");
    const password = await hashPassword(newPassword);

    await prisma.$transaction([
      prisma.otp.update({
        where: {
          id: storedOtp.id,
        },
        data: {
          verifiedAt: new Date(),
        },
      }),
      prisma.user.update({
        where: {
          id: storedOtp.userId,
        },
        data: {
          password,
        },
      }),
      prisma.refreshToken.updateMany({
        where: {
          userId: storedOtp.userId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      }),
    ]);
  },

  changePassword: async (
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) => {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "User not found.");
    }

    const passwordMatches = await comparePassword(currentPassword, user.password);

    if (!passwordMatches) {
      throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Current password is incorrect.");
    }

    const password = await hashPassword(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          password,
        },
      }),
      prisma.refreshToken.updateMany({
        where: {
          userId: user.id,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      }),
    ]);
  },
};
