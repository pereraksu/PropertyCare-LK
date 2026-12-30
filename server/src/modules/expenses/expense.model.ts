import mongoose, { Schema } from "mongoose";

import {
  EXPENSE_CATEGORIES,
  STORED_PAYMENT_STATUSES,
  PAYMENT_METHODS,
  type ExpenseData,
} from "./expense.types.js";

/* ======================================================
   EXPENSE DOCUMENT
====================================================== */

export interface ExpenseDocument
  extends Omit<
    ExpenseData,
    | "propertyId"
    | "contractorId"
    | "workOrderId"
    | "expenseDate"
    | "dueDate"
  > {
  propertyId: mongoose.Types.ObjectId;

  contractorId: mongoose.Types.ObjectId | null;

  workOrderId: mongoose.Types.ObjectId | null;

  expenseDate: Date;

  dueDate: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

/* ======================================================
   EXPENSE SCHEMA
====================================================== */

const expenseSchema = new Schema<ExpenseDocument>(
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

    contractorId: {
      type: Schema.Types.ObjectId,
      ref: "Contractor",
      default: null,
    },

    workOrderId: {
      type: Schema.Types.ObjectId,
      ref: "WorkOrder",
      default: null,
    },

    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,

      validate: {
        validator: (value: number): boolean => {
          return (
            Number.isFinite(value) &&
            value > 0 &&
            Number.isSafeInteger(
              Math.round(value * 100),
            ) &&
            Number(value.toFixed(2)) === value
          );
        },

        message:
          "Amount must be a positive finite number with a maximum of two decimal places.",
      },
    },

    expenseDate: {
      type: Date,
      required: true,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    paymentStatus: {
      type: String,
      enum: STORED_PAYMENT_STATUSES,
      required: true,
      default: "Pending",
    },

    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      required: true,
      default: "Not Paid",
    },

    invoiceNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "expenses",
  },
);

/* ======================================================
   DATABASE INDEXES
====================================================== */

// Property-based expense filtering
expenseSchema.index({
  propertyId: 1,
  paymentStatus: 1,
});

// Contractor-based expense filtering
expenseSchema.index({
  contractorId: 1,
  paymentStatus: 1,
});

// Work Order relationship
expenseSchema.index({
  workOrderId: 1,
});

// Category and date filtering
expenseSchema.index({
  category: 1,
  expenseDate: -1,
});

// Payment status and overdue queries
expenseSchema.index({
  paymentStatus: 1,
  dueDate: 1,
});

// Payment method filtering
expenseSchema.index({
  paymentMethod: 1,
});

// Expense date filtering
expenseSchema.index({
  expenseDate: -1,
});

// Invoice number lookup
expenseSchema.index({
  invoiceNumber: 1,
});

// Stable pagination
expenseSchema.index({
  createdAt: -1,
  _id: -1,
});

/* ======================================================
   EXPENSE MODEL
====================================================== */

const Expense = mongoose.model<ExpenseDocument>(
  "Expense",
  expenseSchema,
);

export default Expense;