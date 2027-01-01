import type { UserRole } from "../auth/auth.types.js";

/* PROFILE SETTINGS */

export interface ProfileSettingsData {
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  bio: string;
}

export interface UpdateProfileInput {
  fullName: string;
  phone: string;
  avatar: string;
  bio: string;
}

/* COMPANY SETTINGS */

export interface CompanySettingsData {
  companyName: string;
  registrationNumber: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  website: string;
}

/* NOTIFICATION PREFERENCES */

export interface NotificationSettingsData {
  emailNotifications: boolean;
  systemNotifications: boolean;
  maintenanceAlerts: boolean;
  quotationAlerts: boolean;
  workOrderAlerts: boolean;
  paymentAlerts: boolean;
  propertyUpdates: boolean;
  weeklyReports: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS:
  NotificationSettingsData = {
    emailNotifications: false,
    systemNotifications: true,
    maintenanceAlerts: true,
    quotationAlerts: true,
    workOrderAlerts: true,
    paymentAlerts: true,
    propertyUpdates: true,
    weeklyReports: false,
  };

/* GENERAL PREFERENCES */

export const SUPPORTED_TIMEZONES = [
  "Asia/Colombo",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Europe/London",
  "UTC",
] as const;

export const SUPPORTED_LANGUAGES = [
  "English",
  "Sinhala",
  "Tamil",
] as const;

export const SUPPORTED_DATE_FORMATS = [
  "DD/MM/YYYY",
  "MM/DD/YYYY",
  "YYYY-MM-DD",
] as const;

export const SUPPORTED_PAGE_SIZES = [
  5, 10, 20, 50,
] as const;

export interface GeneralSettingsData {
  currency: "LKR";
  timezone: (typeof SUPPORTED_TIMEZONES)[number];
  language: (typeof SUPPORTED_LANGUAGES)[number];
  dateFormat: (typeof SUPPORTED_DATE_FORMATS)[number];
  itemsPerPage: (typeof SUPPORTED_PAGE_SIZES)[number];
}

export const DEFAULT_GENERAL_SETTINGS:
  GeneralSettingsData = {
    currency: "LKR",
    timezone: "Asia/Colombo",
    language: "English",
    dateFormat: "DD/MM/YYYY",
    itemsPerPage: 10,
  };

/* ACCOUNT INFORMATION */

export interface SettingsAccount {
  id: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string | null;
}

/* ROLE-BASED PERMISSIONS */

export interface SettingsPermissions {
  canEditProfile: boolean;
  canChangePassword: boolean;
  canEditCompanySettings: boolean;
  canEditNotificationPreferences: boolean;
  canEditGeneralPreferences: boolean;
}

/* FEATURE AVAILABILITY */

export interface SettingsCapabilities {
  emailDeliveryAvailable: boolean;
  weeklyReportsAvailable: boolean;
}

/* COMPLETE SETTINGS RESPONSE */

export interface AppSettingsResponse {
  profile: ProfileSettingsData;
  company: CompanySettingsData | null;
  organizationName: string;
  notifications: NotificationSettingsData;
  general: GeneralSettingsData;
  account: SettingsAccount;
  permissions: SettingsPermissions;
  capabilities: SettingsCapabilities;
}
