import mongoose, { Schema } from "mongoose";

import type { Types } from "mongoose";

import {
  UNIT_TYPES,
  UNIT_STATUSES,
} from "./unit.types.js";

import type {
  UnitData,
} from "./unit.types.js";

export interface UnitDocument
  extends Omit<UnitData, "propertyId"> {
  propertyId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const unitSchema = new Schema<UnitDocument>(
  {
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    unitNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },

    type: {
      type: String,
      required: true,
      enum: UNIT_TYPES,
    },

    floor: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    bedrooms: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message:
          "Bedrooms must be a non-negative integer.",
      },
    },

    bathrooms: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message:
          "Bathrooms must be a non-negative integer.",
      },
    },

    area: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message:
          "Area must be a valid number.",
      },
    },

    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isFinite,
        message:
          "Monthly rent must be a valid number.",
      },
    },

    status: {
      type: String,
      required: true,
      enum: UNIT_STATUSES,
      default: "Vacant",
    },

    tenantName: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "units",
  },
);

// Prevent duplicate unit numbers
// within the same property.

unitSchema.index(
  {
    propertyId: 1,
    unitNumber: 1,
  },
  {
    unique: true,
  },
);

// Filtering indexes

unitSchema.index({
  propertyId: 1,
  status: 1,
});

unitSchema.index({
  type: 1,
});

unitSchema.index({
  status: 1,
});

// Sorting index

unitSchema.index({
  createdAt: -1,
  _id: -1,
});

const Unit = mongoose.model<UnitDocument>(
  "Unit",
  unitSchema,
);

export default Unit;