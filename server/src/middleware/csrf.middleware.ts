import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../config/env.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function csrfProtection(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const origin = req.get("Origin");

  if (origin !== undefined && origin !== env.CLIENT_URL) {
    res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
    return;
  }

  if (req.get("X-PropertyCare-CSRF") !== "1") {
    res.status(403).json({
      success: false,
      message: "CSRF protection validation failed.",
    });
    return;
  }

  next();
}