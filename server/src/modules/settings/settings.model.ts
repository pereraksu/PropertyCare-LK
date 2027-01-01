import mongoose, { Schema } from "mongoose";

import type {
  CompanySettingsData,
} from "./settings.types.js";

export interface CompanySettingsDocument
  extends CompanySettingsData {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}

export const COMPANY_SETTINGS_ID = "organization";

const companySettingsSchema =
  new Schema<CompanySettingsDocument>(
    {
      _id: {
        type: String,
        required: true,
        enum: [COMPANY_SETTINGS_ID],
        default: COMPANY_SETTINGS_ID,
      },

      companyName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
        default: "PropertyCare LK",
      },

      registrationNumber: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 254,
        default: "",
      },

      phone: {
        type: String,
        trim: true,
        maxlength: 30,
        default: "",
      },

      address: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      city: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      country: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
        default: "Sri Lanka",
      },

      website: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },
    },

    {
      timestamps: true,
      versionKey: false,
      collection: "company_settings",
    },
  );

const CompanySettings =
  mongoose.model<CompanySettingsDocument>(
    "CompanySettings",
    companySettingsSchema,
  );

export default CompanySettings;
