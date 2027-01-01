import type {
  NotificationSettingsData,
  GeneralSettingsData,
} from "../settings/settings.types.js";


import type { Request } from "express";

export type UserRole = "admin" | "manager" | "staff";

export interface IUser {
  profilePhone?: string;

  profileBio?: string;

  profileAvatar?: string;

  notificationPreferences?: NotificationSettingsData;

  generalPreferences?: GeneralSettingsData;

  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  tokenVersion: number;
  lastLogin?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface AuthTokenPayload {
  userId: string;
  role: UserRole;
  tokenVersion: number;
}

export interface AuthRequest extends Request {
  user?: AuthTokenPayload;
}
