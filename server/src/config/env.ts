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

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT configuration");
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",

  PORT: port,

  CLIENT_URL:
    process.env.CLIENT_URL || "http://localhost:5173",

  MONGODB_URI: getRequiredEnv("MONGODB_URI"),

  JWT_SECRET: getRequiredEnv("JWT_SECRET"),

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};