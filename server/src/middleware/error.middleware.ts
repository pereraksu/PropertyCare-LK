import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

import type {
  ApiErrorResponse,
} from "../shared/types/api.types.js";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = "Internal server error";
  let errors: unknown;

  // Custom API errors
  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  }

  // MongoDB validation errors
  else if (
    error instanceof mongoose.Error.ValidationError
  ) {
    statusCode = 400;
    message = "Validation failed";

    errors = Object.values(error.errors).map(
      (item) => item.message,
    );
  }

  // Invalid MongoDB ObjectId
  else if (
    error instanceof mongoose.Error.CastError
  ) {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // Duplicate MongoDB records
  else if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    statusCode = 409;
    message = "A record with this value already exists";
  }

  // Invalid JSON request
  else if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  // JWT errors
  else if (error instanceof Error) {
    if (error.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid authentication token";
    } else if (error.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Authentication token has expired";
    }
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const response: ApiErrorResponse = {
    success: false,
    message,

    ...(errors !== undefined ? { errors } : {}),

    ...(env.NODE_ENV === "development" &&
    error instanceof Error
      ? { stack: error.stack }
      : {}),
  };

  res.status(statusCode).json(response);
}