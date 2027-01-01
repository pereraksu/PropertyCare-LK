import type {
  ProfileSettingsData,
  CompanySettingsData,
  NotificationSettingsData,
} from "./settings.types";


export type SettingsUserRole =
  | "admin"
  | "manager"
  | "staff";


export interface UpdateProfileInput {
  fullName: string;
  phone: string;
  avatar: string;
  bio: string;
}


export interface GeneralPreferences {
  currency: "LKR";

  timezone:
    | "Asia/Colombo"
    | "Asia/Kolkata"
    | "Asia/Dubai"
    | "Europe/London"
    | "UTC";

  language:
    | "English"
    | "Sinhala"
    | "Tamil";

  dateFormat:
    | "DD/MM/YYYY"
    | "MM/DD/YYYY"
    | "YYYY-MM-DD";

  itemsPerPage: 5 | 10 | 20 | 50;
}


export interface SettingsAccount {
  id: string;
  role: SettingsUserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string | null;
}


export interface SettingsPermissions {
  canEditProfile: boolean;
  canChangePassword: boolean;
  canEditCompanySettings: boolean;
  canEditNotificationPreferences: boolean;
  canEditGeneralPreferences: boolean;
}


export interface SettingsCapabilities {
  emailDeliveryAvailable: boolean;
  weeklyReportsAvailable: boolean;
}


export interface AppSettingsResponse {
  profile: Omit<ProfileSettingsData, "role"> & {
    role: SettingsUserRole;
  };

  company: CompanySettingsData | null;

  organizationName: string;

  notifications: NotificationSettingsData;

  general: GeneralPreferences;

  account: SettingsAccount;

  permissions: SettingsPermissions;

  capabilities: SettingsCapabilities;
}


export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}


export interface SettingsApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
