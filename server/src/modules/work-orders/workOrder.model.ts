
import mongoose, { Schema } from "mongoose";

import {
  WORK_ORDER_STATUSES,
  WORK_ORDER_PRIORITIES,
  type WorkOrderData,
} from "./workOrder.types.js";

export interface WorkOrderDocument
  extends Omit<
    WorkOrderData,
    | "propertyId"
    | "unitId"
    | "contractorId"
    | "maintenanceRequestId"
    | "quotationId"
    | "startDate"
    | "dueDate"
  > {
  propertyId: mongoose.Types.ObjectId;

  unitId: mongoose.Types.ObjectId | null;

  contractorId: mongoose.Types.ObjectId | null;

  maintenanceRequestId:
    | mongoose.Types.ObjectId
    | null;

  quotationId: mongoose.Types.ObjectId | null;

  startDate: Date;
  dueDate: Date;

  createdAt: Date;
  updatedAt: Date;
}

const workOrderSchema =
  new Schema<WorkOrderDocument>(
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

      unitId: {
        type: Schema.Types.ObjectId,
        ref: "Unit",
        default: null,
      },

      contractorId: {
        type: Schema.Types.ObjectId,
        ref: "Contractor",
        default: null,
      },

      maintenanceRequestId: {
        type: Schema.Types.ObjectId,
        ref: "Maintenance",
        default: null,
      },

      quotationId: {
        type: Schema.Types.ObjectId,
        ref: "Quotation",
        default: null,
      },

      description: {
        type: String,
        trim: true,
        maxlength: 3000,
        default: "",
      },

      priority: {
        type: String,
        enum: WORK_ORDER_PRIORITIES,
        required: true,
        default: "Medium",
      },

      status: {
        type: String,
        enum: WORK_ORDER_STATUSES,
        required: true,
        default: "Pending",
      },

      startDate: {
        type: Date,
        required: true,
      },

      dueDate: {
        type: Date,
        required: true,
      },

      estimatedCost: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
        validate: {
          validator: Number.isFinite,
          message:
            "Estimated cost must be a finite number.",
        },
      },

      actualCost: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
        validate: {
          validator: Number.isFinite,
          message:
            "Actual cost must be a finite number.",
        },
      },

      progress: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 0,
        validate: {
          validator: Number.isSafeInteger,
          message:
            "Progress must be a whole number.",
        },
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
      collection: "work_orders",
    },
  );

// Property-based filtering
workOrderSchema.index({
  propertyId: 1,
  status: 1,
});

// Unit relationship
workOrderSchema.index({
  unitId: 1,
});

// Contractor-based filtering
workOrderSchema.index({
  contractorId: 1,
  status: 1,
});

// Maintenance relationship
workOrderSchema.index({
  maintenanceRequestId: 1,
});

// Prevent multiple work orders
// from referencing the same quotation.
// Direct work orders with null quotationId
// are excluded from the unique index.
workOrderSchema.index(
  {
    quotationId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      quotationId: {
        $type: "objectId",
      },
    },
  },
);

// Status filtering
workOrderSchema.index({
  status: 1,
});

// Priority and status filtering
workOrderSchema.index({
  priority: 1,
  status: 1,
});

// Scheduling and overdue queries
workOrderSchema.index({
  dueDate: 1,
  status: 1,
});

// Start date filtering
workOrderSchema.index({
  startDate: -1,
});

// Stable pagination
workOrderSchema.index({
  createdAt: -1,
  _id: -1,
});

const WorkOrder =
  mongoose.model<WorkOrderDocument>(
    "WorkOrder",
    workOrderSchema,
  );

export default WorkOrder;
