import mongoose, { Schema } from "mongoose";

import type { IUser } from "./auth.types.js";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_GENERAL_SETTINGS,
  SUPPORTED_TIMEZONES,
  SUPPORTED_LANGUAGES,
  SUPPORTED_DATE_FORMATS,
  SUPPORTED_PAGE_SIZES,
  type NotificationSettingsData,
  type GeneralSettingsData,
} from "../settings/settings.types.js";

/* NOTIFICATION PREFERENCES SCHEMA */

const notificationPreferencesSchema =
  new Schema<NotificationSettingsData>(
    {
      emailNotifications: {
        type: Boolean,
        default: false,
      },

      systemNotifications: {
        type: Boolean,
        default: true,
      },

      maintenanceAlerts: {
        type: Boolean,
        default: true,
      },

      quotationAlerts: {
        type: Boolean,
        default: true,
      },

      workOrderAlerts: {
        type: Boolean,
        default: true,
      },

      paymentAlerts: {
        type: Boolean,
        default: true,
      },

      propertyUpdates: {
        type: Boolean,
        default: true,
      },

      weeklyReports: {
        type: Boolean,
        default: false,
      },
    },

    {
      _id: false,
    },
  );

/* GENERAL PREFERENCES SCHEMA */

const generalPreferencesSchema =
  new Schema<GeneralSettingsData>(
    {
      currency: {
        type: String,
        enum: ["LKR"],
        default: "LKR",
      },

      timezone: {
        type: String,
        enum: [...SUPPORTED_TIMEZONES],
        default: "Asia/Colombo",
      },

      language: {
        type: String,
        enum: [...SUPPORTED_LANGUAGES],
        default: "English",
      },

      dateFormat: {
        type: String,
        enum: [...SUPPORTED_DATE_FORMATS],
        default: "DD/MM/YYYY",
      },

      itemsPerPage: {
        type: Number,
        enum: [...SUPPORTED_PAGE_SIZES],
        default: 10,
      },
    },

    {
      _id: false,
    },
  );

/* USER SCHEMA */

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "manager", "staff"],
      default: "staff",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    /* PROFILE INFORMATION */

    profilePhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "",
    },

    profileBio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    profileAvatar: {
      type: String,
      maxlength: 700000,
      default: "",
      select: false,
    },

    /* USER NOTIFICATION PREFERENCES */

    notificationPreferences: {
      type: notificationPreferencesSchema,
      default: () => ({
        ...DEFAULT_NOTIFICATION_SETTINGS,
      }),
    },

    /* USER GENERAL PREFERENCES */

    generalPreferences: {
      type: generalPreferencesSchema,
      default: () => ({
        ...DEFAULT_GENERAL_SETTINGS,
      }),
    },
  },

  {
    timestamps: true,
    versionKey: false,
  },
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;
