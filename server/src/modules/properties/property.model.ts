import mongoose, { Schema } from "mongoose";

import {
  PROPERTY_TYPES,
  PROPERTY_STATUSES,
} from "./property.types.js";

import type {
  PropertyData,
} from "./property.types.js";

export interface PropertyDocument extends PropertyData {
  createdAt: Date;
  updatedAt: Date;

  // Internal revision for serializing unit-status changes.
  unitSyncVersion?: number;
}

const propertySchema = new Schema<PropertyDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    type: {
      type: String,
      required: true,
      enum: PROPERTY_TYPES,
    },

    status: {
      type: String,
      required: true,
      enum: PROPERTY_STATUSES,
      default: "Vacant",
    },

    unitSyncVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    units: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Units must be a positive integer.",
      },
    },

    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message: "Monthly rent must be a valid number.",
      },
    },

    owner: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "properties",
  },
);

propertySchema.index({ type: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ city: 1 });
propertySchema.index({ createdAt: -1, _id: -1 });

const Property = mongoose.model<PropertyDocument>(
  "Property",
  propertySchema,
);

export default Property;
