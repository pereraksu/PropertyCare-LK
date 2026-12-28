
import type {
  Request,
  Response,
  CookieOptions,
} from "express";

import type { AuthRequest } from "./auth.types.js";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  changeUserPassword,
  logoutUser,
  AuthError,
} from "./auth.service.js";

import {
  validateRegister,
  validateLogin,
  validateChangePassword,
} from "./auth.validation.js";

import {
  AUTH_COOKIE_NAME,
  TOKEN_MAX_AGE,
} from "../../utils/jwt.js";

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  };
}

function handleError(
  error: unknown,
  res: Response,
): void {
  if (error instanceof AuthError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  console.error("Authentication error:", error);

  res.status(500).json({
    success: false,
    message: "An internal server error occurred.",
  });
}

function handleValidationError(
  error: unknown,
  res: Response,
): void {
  res.status(400).json({
    success: false,
    message:
      error instanceof Error
        ? error.message
        : "Invalid request data.",
  });
}

export async function register(
  req: Request,
  res: Response,
): Promise<void> {
  if (process.env.ALLOW_PUBLIC_REGISTRATION !== "true") {
    res.status(403).json({
      success: false,
      message: "Public registration is disabled.",
    });

    return;
  }

  let data;

  try {
    data = validateRegister(req.body);
  } catch (error) {
    handleValidationError(error, res);
    return;
  }

  try {
    const user = await registerUser(data);

    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: user,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function login(
  req: Request,
  res: Response,
): Promise<void> {
  let data;

  try {
    data = validateLogin(req.body);
  } catch (error) {
    handleValidationError(error, res);
    return;
  }

  try {
    const result = await loginUser(data);

    res.cookie(AUTH_COOKIE_NAME, result.token, {
      ...getCookieOptions(),
      maxAge: TOKEN_MAX_AGE,
    });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result.user,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function logout(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  try {
    if (req.user) {
      await logoutUser(req.user.userId);
    }

    res.clearCookie(
      AUTH_COOKIE_NAME,
      getCookieOptions(),
    );

    res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function getMe(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });

      return;
    }

    const user = await getCurrentUser(
      req.user.userId,
    );

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully.",
      data: user,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function changePassword(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });

    return;
  }

  let data;

  try {
    data = validateChangePassword(req.body);
  } catch (error) {
    handleValidationError(error, res);
    return;
  }

  try {
    await changeUserPassword(
      req.user.userId,
      data,
    );

    res.clearCookie(
      AUTH_COOKIE_NAME,
      getCookieOptions(),
    );

    res.status(200).json({
      success: true,
      message:
        "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    handleError(error, res);
  }
}
