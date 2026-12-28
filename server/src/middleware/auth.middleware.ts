
import type {
  Response,
  NextFunction,
} from "express";

import type {
  AuthRequest,
  AuthTokenPayload,
} from "../modules/auth/auth.types.js";

import User from "../modules/auth/auth.model.js";

import {
  AUTH_COOKIE_NAME,
  verifyToken,
} from "../utils/jwt.js";

export async function protect(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = req.headers.authorization;

  const bearerToken = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : undefined;

  const token =
    bearerToken || req.cookies?.[AUTH_COOKIE_NAME];

  if (!token || typeof token !== "string") {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please log in.",
    });

    return;
  }

  let decoded: AuthTokenPayload;

  try {
    decoded = verifyToken(token);
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });

    return;
  }

  try {
    const user = await User.findById(
      decoded.userId,
    ).select("+tokenVersion");

    if (
      !user ||
      !user.isActive ||
      user.tokenVersion !== decoded.tokenVersion
    ) {
      res.status(401).json({
        success: false,
        message: "Your session is no longer valid.",
      });

      return;
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    };

    next();
  } catch (error) {
    next(error);
  }
}
