import User from "../auth/auth.model.js";

import CompanySettings, {
  COMPANY_SETTINGS_ID,
} from "./settings.model.js";

import { ApiError } from "../../utils/ApiError.js";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_GENERAL_SETTINGS,

  type AppSettingsResponse,
  type CompanySettingsData,
  type UpdateProfileInput,
  type NotificationSettingsData,
  type GeneralSettingsData,
} from "./settings.types.js";

/* ======================================================
   DEFAULT COMPANY INFORMATION
====================================================== */

const DEFAULT_COMPANY_SETTINGS:
  CompanySettingsData = {

  companyName: "PropertyCare LK",

  registrationNumber: "",

  email: "",

  phone: "",

  address: "",

  city: "",

  country: "Sri Lanka",

  website: "",
};

/* ======================================================
   AUTHENTICATED USER HELPER
====================================================== */

async function getActiveUser(
  userId: string,
) {
  const user = await User.findOne({
    _id: userId,
    isActive: true,
  }).select("+profileAvatar");

  if (!user) {
    throw new ApiError(
      404,
      "Active user account not found.",
    );
  }

  return user;
}

/* ======================================================
   COMPANY SETTINGS HELPER
====================================================== */

async function getCompanySettings():
  Promise<CompanySettingsData> {

  const company =
    await CompanySettings.findById(
      COMPANY_SETTINGS_ID,
    );

  if (!company) {
    return {
      ...DEFAULT_COMPANY_SETTINGS,
    };
  }

  return {
    companyName: company.companyName,

    registrationNumber:
      company.registrationNumber,

    email: company.email,

    phone: company.phone,

    address: company.address,

    city: company.city,

    country: company.country,

    website: company.website,
  };
}

/* ======================================================
   NOTIFICATION PREFERENCES HELPER
====================================================== */

function formatNotificationSettings(
  preferences:
    NotificationSettingsData | undefined,
): NotificationSettingsData {

  return {
    emailNotifications: false,

    systemNotifications:
      preferences?.systemNotifications ??
      DEFAULT_NOTIFICATION_SETTINGS.systemNotifications,

    maintenanceAlerts:
      preferences?.maintenanceAlerts ??
      DEFAULT_NOTIFICATION_SETTINGS.maintenanceAlerts,

    quotationAlerts:
      preferences?.quotationAlerts ??
      DEFAULT_NOTIFICATION_SETTINGS.quotationAlerts,

    workOrderAlerts:
      preferences?.workOrderAlerts ??
      DEFAULT_NOTIFICATION_SETTINGS.workOrderAlerts,

    paymentAlerts:
      preferences?.paymentAlerts ??
      DEFAULT_NOTIFICATION_SETTINGS.paymentAlerts,

    propertyUpdates:
      preferences?.propertyUpdates ??
      DEFAULT_NOTIFICATION_SETTINGS.propertyUpdates,

    weeklyReports: false,
  };
}

/* ======================================================
   GENERAL PREFERENCES HELPER
====================================================== */

function formatGeneralSettings(
  preferences:
    GeneralSettingsData | undefined,
): GeneralSettingsData {

  return {
    currency: "LKR",

    timezone:
      preferences?.timezone ??
      DEFAULT_GENERAL_SETTINGS.timezone,

    language:
      preferences?.language ??
      DEFAULT_GENERAL_SETTINGS.language,

    dateFormat:
      preferences?.dateFormat ??
      DEFAULT_GENERAL_SETTINGS.dateFormat,

    itemsPerPage:
      preferences?.itemsPerPage ??
      DEFAULT_GENERAL_SETTINGS.itemsPerPage,
  };
}

/* ======================================================
   GET COMPLETE SETTINGS
====================================================== */

export async function getSettings(
  userId: string,
): Promise<AppSettingsResponse> {

  const user =
    await getActiveUser(userId);

  const company =
    await getCompanySettings();

  const isAdmin =
    user.role === "admin";

  return {
    profile: {
      fullName: user.name,

      email: user.email,

      phone: user.profilePhone ?? "",

      role: user.role,

      avatar: user.profileAvatar ?? "",

      bio: user.profileBio ?? "",
    },

    company: isAdmin
      ? company
      : null,

    organizationName:
      company.companyName,

    notifications:
      formatNotificationSettings(
        user.notificationPreferences,
      ),

    general:
      formatGeneralSettings(
        user.generalPreferences,
      ),

    account: {
      id: user._id.toString(),

      role: user.role,

      isActive: user.isActive,

      lastLogin:
        user.lastLogin?.toISOString() ??
        null,

      createdAt:
        user.createdAt?.toISOString() ??
        null,
    },

    permissions: {
      canEditProfile: true,

      canChangePassword: true,

      canEditCompanySettings: isAdmin,

      canEditNotificationPreferences: true,

      canEditGeneralPreferences: true,
    },

    capabilities: {
      emailDeliveryAvailable: false,

      weeklyReportsAvailable: false,
    },
  };
}

/* ======================================================
   UPDATE USER PROFILE
====================================================== */

export async function updateProfile(
  userId: string,
  data: UpdateProfileInput,
): Promise<AppSettingsResponse> {

  const result = await User.updateOne(
    {
      _id: userId,

      isActive: true,
    },

    {
      $set: {
        name: data.fullName,

        profilePhone: data.phone,

        profileAvatar: data.avatar,

        profileBio: data.bio,
      },
    },

    {
      runValidators: true,
    },
  );

  if (result.matchedCount !== 1) {
    throw new ApiError(
      404,
      "Active user account not found.",
    );
  }

  return getSettings(userId);
}

/* ======================================================
   UPDATE COMPANY SETTINGS

   Administrator only
====================================================== */

export async function updateCompanySettings(
  userId: string,
  data: CompanySettingsData,
): Promise<AppSettingsResponse> {

  const user = await User.findOne({
    _id: userId,

    isActive: true,
  }).select("role");

  if (!user) {
    throw new ApiError(
      404,
      "Active user account not found.",
    );
  }

  if (user.role !== "admin") {
    throw new ApiError(
      403,
      "Only administrators can update company settings.",
    );
  }

  await CompanySettings.updateOne(
    {
      _id: COMPANY_SETTINGS_ID,
    },

    {
      $set: {
        companyName: data.companyName,

        registrationNumber:
          data.registrationNumber,

        email: data.email,

        phone: data.phone,

        address: data.address,

        city: data.city,

        country: data.country,

        website: data.website,
      },
    },

    {
      upsert: true,

      runValidators: true,

      setDefaultsOnInsert: true,
    },
  );

  return getSettings(userId);
}

/* ======================================================
   UPDATE NOTIFICATION PREFERENCES
====================================================== */

export async function updateNotificationSettings(
  userId: string,
  data: NotificationSettingsData,
): Promise<AppSettingsResponse> {

  const preferences =
    formatNotificationSettings(data);

  const result = await User.updateOne(
    {
      _id: userId,

      isActive: true,
    },

    {
      $set: {
        notificationPreferences:
          preferences,
      },
    },

    {
      runValidators: true,
    },
  );

  if (result.matchedCount !== 1) {
    throw new ApiError(
      404,
      "Active user account not found.",
    );
  }

  return getSettings(userId);
}

/* ======================================================
   UPDATE GENERAL PREFERENCES
====================================================== */

export async function updateGeneralSettings(
  userId: string,
  data: GeneralSettingsData,
): Promise<AppSettingsResponse> {

  const preferences =
    formatGeneralSettings(data);

  const result = await User.updateOne(
    {
      _id: userId,

      isActive: true,
    },

    {
      $set: {
        generalPreferences:
          preferences,
      },
    },

    {
      runValidators: true,
    },
  );

  if (result.matchedCount !== 1) {
    throw new ApiError(
      404,
      "Active user account not found.",
    );
  }

  return getSettings(userId);
}
