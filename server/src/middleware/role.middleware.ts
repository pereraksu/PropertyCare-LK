
import type {
  Response,
  NextFunction,
} from "express";

import type {
  AuthRequest,
  UserRole,
} from "../modules/auth/auth.types.js";

export function authorize(...roles: UserRole[]) {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });

      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message:
          "You do not have permission to access this resource.",
      });

      return;
    }

    next();
  };
}
