
import bcrypt from "bcryptjs";

import User from "./auth.model.js";

import type {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
} from "./auth.types.js";

import { generateToken } from "../../utils/jwt.js";

export class AuthError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function registerUser(data: RegisterInput) {
  const existingUser = await User.findOne({
    email: data.email,
  });

  if (existingUser) {
    throw new AuthError(
      409,
      "An account with this email already exists.",
    );
  }

  const hashedPassword = await bcrypt.hash(
    data.password,
    12,
  );

  try {
    const user = await User.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: "staff",
      isActive: true,
    });

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AuthError(
        409,
        "An account with this email already exists.",
      );
    }

    throw error;
  }
}

export async function loginUser(data: LoginInput) {
  const user = await User.findOne({
    email: data.email,
  }).select("+password +tokenVersion");

  if (!user || !user.isActive) {
    throw new AuthError(
      401,
      "Invalid email or password.",
    );
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new AuthError(
      401,
      "Invalid email or password.",
    );
  }

  user.lastLogin = new Date();

  await user.save();

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
    },
  };
}

export async function getCurrentUser(userId: string) {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new AuthError(404, "User not found.");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function changeUserPassword(
  userId: string,
  data: ChangePasswordInput,
) {
  const user = await User.findById(userId).select(
    "+password +tokenVersion",
  );

  if (!user || !user.isActive) {
    throw new AuthError(404, "User not found.");
  }

  const isPasswordValid = await bcrypt.compare(
    data.currentPassword,
    user.password,
  );

  if (!isPasswordValid) {
    throw new AuthError(
      400,
      "Current password is incorrect.",
    );
  }

  const hashedPassword = await bcrypt.hash(
    data.newPassword,
    12,
  );

  const result = await User.updateOne(
    {
      _id: user._id,
      tokenVersion: user.tokenVersion,
    },
    {
      $set: {
        password: hashedPassword,
      },
      $inc: {
        tokenVersion: 1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new AuthError(
      409,
      "Account changed. Please log in again.",
    );
  }
}

export async function logoutUser(userId: string) {
  await User.updateOne(
    { _id: userId },
    {
      $inc: {
        tokenVersion: 1,
      },
    },
  );
}
