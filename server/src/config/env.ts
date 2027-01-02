import dotenv from "dotenv";

dotenv.config();

function getRequiredEnv(key: string): string {
  const value = process.env[key];

  if (!value || !value.trim()) {
    throw new Error(
      `Missing required environment variable: ${key}`,
    );
  }

  return value;
}

const nodeEnv = process.env.NODE_ENV || "development";

if (!["development", "production", "test"].includes(nodeEnv)) {
  throw new Error("Invalid NODE_ENV configuration.");
}

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT configuration.");
}

const jwtSecret = getRequiredEnv("JWT_SECRET");

if (jwtSecret.trim().length < 32) {
  throw new Error(
    "JWT_SECRET must contain at least 32 characters.",
  );
}

const clientUrl =
  nodeEnv === "production"
    ? getRequiredEnv("CLIENT_URL")
    : process.env.CLIENT_URL || "http://localhost:5173";

let clientOrigin: URL;

try {
  clientOrigin = new URL(clientUrl);
} catch {
  throw new Error("Invalid CLIENT_URL configuration.");
}

if (
  !["http:", "https:"].includes(clientOrigin.protocol) ||
  clientOrigin.origin !== clientUrl
) {
  throw new Error(
    "CLIENT_URL must be an exact HTTP or HTTPS origin.",
  );
}

if (
  nodeEnv === "production" &&
  clientOrigin.protocol !== "https:"
) {
  throw new Error(
    "Production CLIENT_URL must use HTTPS.",
  );
}

export const env = {
  NODE_ENV: nodeEnv,
  PORT: port,
  CLIENT_URL: clientUrl,
  MONGODB_URI: getRequiredEnv("MONGODB_URI"),
  JWT_SECRET: jwtSecret,

  // Centralized authentication lifetime: 24 hours.
  JWT_TTL_SECONDS: 24 * 60 * 60,
};
