import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import type { AuthTokenPayload } from "../modules/auth/auth.types.js";

export const AUTH_COOKIE_NAME = "propertycare_token";

export const TOKEN_MAX_AGE = env.JWT_TTL_SECONDS * 1000;

export function generateToken(
  payload: AuthTokenPayload,
): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_TTL_SECONDS,
    issuer: "propertycare-lk",
    audience: "propertycare-client",
  });
}

export function verifyToken(
  token: string,
): AuthTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: "propertycare-lk",
    audience: "propertycare-client",
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    typeof decoded.exp !== "number" ||
    !Number.isInteger(decoded.exp) ||
    typeof decoded.tokenVersion !== "number" ||
    !Number.isInteger(decoded.tokenVersion) ||
    decoded.tokenVersion < 0 ||
    !["admin", "manager", "staff"].includes(decoded.role)
  ) {
    throw new Error("Invalid authentication token.");
  }

  return {
    userId: decoded.userId,
    role: decoded.role,
    tokenVersion: decoded.tokenVersion,
  };
}
