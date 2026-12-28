
import mongoose, { Schema } from "mongoose";

import {
  CONTRACTOR_STATUSES,
  CONTRACTOR_SPECIALIZATIONS,
} from "./contractor.types.js";

import type {
  ContractorData,
} from "./contractor.types.js";

// MongoDB document interface

export interface ContractorDocument
  extends Omit<ContractorData, "registeredDate"> {
  registeredDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Contractor schema

const contractorSchema =
  new Schema<ContractorDocument>(
    {
      name: {
        type: String,
        required: [
          true,
          "Contractor name is required.",
        ],
        trim: true,
        maxlength: 150,
      },

      company: {
        type: String,
        required: [
          true,
          "Company name is required.",
        ],
        trim: true,
        maxlength: 150,
      },

      specialization: {
        type: String,
        enum: CONTRACTOR_SPECIALIZATIONS,
        required: true,
      },

      phone: {
        type: String,
        required: [
          true,
          "Phone number is required.",
        ],
        trim: true,
        maxlength: 30,
        match: [
          /^\+?[0-9][0-9 ()-]{5,28}$/,
          "Invalid phone number.",
        ],
      },

      email: {
        type: String,
        required: [
          true,
          "Email address is required.",
        ],
        trim: true,
        lowercase: true,
        maxlength: 254,
        match: [
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          "Invalid email address.",
        ],
      },

      address: {
        type: String,
        required: [
          true,
          "Address is required.",
        ],
        trim: true,
        maxlength: 500,
      },

      status: {
        type: String,
        enum: CONTRACTOR_STATUSES,
        required: true,
        default: "Available",
      },

      experience: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        validate: {
          validator: Number.isSafeInteger,
          message:
            "Experience must be a non-negative integer.",
        },
      },

      completedJobs: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        validate: {
          validator: Number.isSafeInteger,
          message:
            "Completed jobs must be a non-negative integer.",
        },
      },

      rating: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        max: 5,
        validate: {
          validator: Number.isFinite,
          message:
            "Rating must be a finite number.",
        },
      },

      registeredDate: {
        type: Date,
        required: [
          true,
          "Registered date is required.",
        ],
      },

      notes: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: "",
      },
    },
    {
      timestamps: true,
      versionKey: false,
      collection: "contractors",
    },
  );

// Database indexes

contractorSchema.index({
  name: 1,
});

contractorSchema.index({
  company: 1,
});

contractorSchema.index({
  email: 1,
});

contractorSchema.index({
  phone: 1,
});

contractorSchema.index({
  status: 1,
});

contractorSchema.index({
  specialization: 1,
  status: 1,
});

contractorSchema.index({
  registeredDate: -1,
});

contractorSchema.index({
  createdAt: -1,
  _id: -1,
});

// Contractor model

const Contractor =
  mongoose.model<ContractorDocument>(
    "Contractor",
    contractorSchema,
  );

export default Contractor;
