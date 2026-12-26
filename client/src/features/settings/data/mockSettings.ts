import type { AppSettings } from "../types/settings.types";

export const mockSettings: AppSettings = {
  profile: {
    fullName: "Property Admin",
    email: "admin@propertycare.lk",
    phone: "0770000000",
    role: "Administrator",
    avatar: "",
    bio: "Property management administrator at PropertyCare LK.",
  },

  company: {
    companyName: "PropertyCare LK",
    registrationNumber: "PV-2026-001",
    email: "info@propertycare.lk",
    phone: "0112000000",
    address: "No. 25, Main Street",
    city: "Colombo",
    country: "Sri Lanka",
    website: "",
  },

  notifications: {
    emailNotifications: true,
    systemNotifications: true,
    maintenanceAlerts: true,
    quotationAlerts: true,
    workOrderAlerts: true,
    paymentAlerts: true,
    propertyUpdates: true,
    weeklyReports: false,
  },

  general: {
    currency: "LKR",
    timezone: "Asia/Colombo",
    language: "English",
    dateFormat: "DD/MM/YYYY",
    itemsPerPage: 10,
  },
};