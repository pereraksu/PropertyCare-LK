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

const parserErrors = new Map([
  [
    "entity.too.large",
    {
      statusCode: 413,
      message: "Request body exceeds the allowed size.",
    },
  ],
  [
    "parameters.too.many",
    {
      statusCode: 413,
      message: "Too many request parameters.",
    },
  ],
  [
    "entity.parse.failed",
    {
      statusCode: 400,
      message: "Invalid JSON or request body.",
    },
  ],
  [
    "request.size.invalid",
    {
      statusCode: 400,
      message: "Invalid request body size.",
    },
  ],
  [
    "encoding.unsupported",
    {
      statusCode: 415,
      message: "Unsupported content encoding.",
    },
  ],
  [
    "charset.unsupported",
    {
      statusCode: 415,
      message: "Unsupported character encoding.",
    },
  ],
]);

function getParserError(error: unknown) {
  if (
    typeof error !== "object" ||
    error === null ||
    !("type" in error) ||
    typeof error.type !== "string" ||
    !("status" in error)
  ) {
    return undefined;
  }

  const knownError = parserErrors.get(error.type);

  return knownError?.statusCode === error.status
    ? knownError
    : undefined;
}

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

  const parserError = getParserError(error);

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  }

  else if (parserError) {
    statusCode = parserError.statusCode;
    message = parserError.message;
  }

  else if (
    error instanceof mongoose.Error.ValidationError
  ) {
    statusCode = 400;
    message = "Validation failed";

    errors = Object.values(error.errors).map(
      (item) => item.message,
    );
  }

  else if (
    error instanceof mongoose.Error.CastError
  ) {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  else if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    statusCode = 409;
    message = "A record with this value already exists";
  }

  else if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  else if (error instanceof Error) {
    if (error.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid authentication token";
    } else if (error.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Authentication token has expired";
    }
  }

  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    if (env.NODE_ENV === "development") {
      console.error(error);
    } else {
      message = "Internal server error";
      errors = undefined;

      console.error("Request failed", {
        statusCode,
      });
    }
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
