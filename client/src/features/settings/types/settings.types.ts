export type SettingsTab =
  | "profile"
  | "company"
  | "security"
  | "notifications"
  | "general";

export interface ProfileSettingsData {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  bio: string;
}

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

export interface GeneralSettingsData {
  currency: string;
  timezone: string;
  language: string;
  dateFormat: string;
  itemsPerPage: number;
}

export interface AppSettings {
  profile: ProfileSettingsData;
  company: CompanySettingsData;
  notifications: NotificationSettingsData;
  general: GeneralSettingsData;
}

export interface SettingsFormProps<T> {
  data: T;
  onSave: (data: T) => void;
}