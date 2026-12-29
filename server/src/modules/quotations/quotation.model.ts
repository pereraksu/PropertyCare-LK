
import mongoose, { Schema } from "mongoose";

import {
  QUOTATION_STATUSES,
  type QuotationData,
} from "./quotation.types.js";

export interface QuotationDocument
  extends Omit<
    QuotationData,
    | "propertyId"
    | "maintenanceRequestId"
    | "contractorId"
    | "quotationDate"
    | "validUntil"
  > {
  propertyId: mongoose.Types.ObjectId;
  maintenanceRequestId: mongoose.Types.ObjectId;
  contractorId: mongoose.Types.ObjectId;
  quotationDate: Date;
  validUntil: Date;
  createdAt: Date;
  updatedAt: Date;
}

const quotationSchema = new Schema<QuotationDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    maintenanceRequestId: {
      type: Schema.Types.ObjectId,
      ref: "Maintenance",
      required: true,
    },

    contractorId: {
      type: Schema.Types.ObjectId,
      ref: "Contractor",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number): boolean =>
          Number.isFinite(value) && value > 0,
        message:
          "Quotation amount must be a positive finite number.",
      },
    },

    quotationDate: {
      type: Date,
      required: true,
    },

    validUntil: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: QUOTATION_STATUSES,
      default: "Pending",
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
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
    collection: "quotations",
  },
);

// Database indexes

quotationSchema.index({
  propertyId: 1,
  status: 1,
});

quotationSchema.index({
  maintenanceRequestId: 1,
  status: 1,
});

quotationSchema.index({
  contractorId: 1,
  status: 1,
});

quotationSchema.index({
  status: 1,
});

quotationSchema.index({
  quotationDate: -1,
});

quotationSchema.index({
  validUntil: 1,
});

quotationSchema.index({
  createdAt: -1,
  _id: -1,
});

const Quotation = mongoose.model<QuotationDocument>(
  "Quotation",
  quotationSchema,
);

export default Quotation;
