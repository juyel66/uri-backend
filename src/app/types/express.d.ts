import type { UserRole, UserStatus } from "../../generated/prisma/client.js";

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      phone: string;
      role: UserRole;
      status: UserStatus;
      isEmailVerified: boolean;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
