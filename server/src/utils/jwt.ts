
import jwt from "jsonwebtoken";
import type { AuthTokenPayload } from "../modules/auth/auth.types.js";

export const AUTH_COOKIE_NAME = "propertycare_token";

export const TOKEN_MAX_AGE = 24 * 60 * 60 * 1000;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must contain at least 32 characters.",
    );
  }

  return secret;
}

export function generateToken(
  payload: AuthTokenPayload,
): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "1d",
    issuer: "propertycare-lk",
    audience: "propertycare-client",
  });
}

export function verifyToken(
  token: string,
): AuthTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    issuer: "propertycare-lk",
    audience: "propertycare-client",
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    typeof decoded.tokenVersion !== "number" ||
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
