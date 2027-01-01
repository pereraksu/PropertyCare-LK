import mongoose, {
  type HydratedDocument,
} from "mongoose";

import Expense, {
  type ExpenseDocument,
} from "./expense.model.js";

import Property from "../properties/property.model.js";

import Contractor from "../contractors/contractor.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import {
  validateExpenseId,
  validateExpenseRules,
} from "./expense.validation.js";

import type {
  ExpenseData,
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseResponse,
  ExpenseQuery,
  ExpenseListResponse,
  PaymentStatus,
} from "./expense.types.js";

/* ======================================================
   INTERNAL TYPES
====================================================== */

type ExpenseRecord =
  HydratedDocument<ExpenseDocument>;

interface ExpenseNames {
  property: string;
  contractor: string;
  workOrder: string;
}

/* ======================================================
   OBJECT ID HELPERS
====================================================== */

function toObjectId(
  value: string,
): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(value);
}

function toNullableObjectId(
  value: string | null,
): mongoose.Types.ObjectId | null {
  return value
    ? toObjectId(value)
    : null;
}

/* ======================================================
   DATE HELPERS
====================================================== */

function toDate(value: string): Date {
  return new Date(
    `${value}T00:00:00.000Z`,
  );
}

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function getSriLankaToday(): string {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  ).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year",
  )?.value;

  const month = parts.find(
    (part) => part.type === "month",
  )?.value;

  const day = parts.find(
    (part) => part.type === "day",
  )?.value;

  if (!year || !month || !day) {
    throw new Error(
      "Failed to calculate the current date.",
    );
  }

  return `${year}-${month}-${day}`;
}

/* ======================================================
   PAYMENT STATUS CALCULATION
====================================================== */

function calculatePaymentStatus(
  expense: ExpenseDocument,
  today = getSriLankaToday(),
): PaymentStatus {
  if (expense.paymentStatus === "Paid") {
    return "Paid";
  }

  if (
    expense.dueDate &&
    formatDate(expense.dueDate) < today
  ) {
    return "Overdue";
  }

  return "Pending";
}

/* ======================================================
   SEARCH HELPER
====================================================== */

function escapeRegex(value: string): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

/* ======================================================
   DATABASE DATA CONVERSION
====================================================== */

function toDatabaseData(
  data: ExpenseData,
) {
  return {
    ...data,

    propertyId: toObjectId(
      data.propertyId,
    ),

    contractorId: toNullableObjectId(
      data.contractorId,
    ),

    workOrderId: toNullableObjectId(
      data.workOrderId,
    ),

    expenseDate: toDate(
      data.expenseDate,
    ),

    dueDate: data.dueDate
      ? toDate(data.dueDate)
      : null,
  };
}

/* ======================================================
   EXTRACT EXISTING EXPENSE DATA
====================================================== */

function extractExpenseData(
  expense: ExpenseDocument,
): ExpenseData {
  return {
    title: expense.title,

    propertyId:
      expense.propertyId.toString(),

    contractorId:
      expense.contractorId?.toString() ??
      null,

    workOrderId:
      expense.workOrderId?.toString() ??
      null,

    category: expense.category,

    amount: expense.amount,

    expenseDate: formatDate(
      expense.expenseDate,
    ),

    dueDate: expense.dueDate
      ? formatDate(expense.dueDate)
      : null,

    paymentStatus:
      expense.paymentStatus,

    paymentMethod:
      expense.paymentMethod,

    invoiceNumber:
      expense.invoiceNumber,

    description:
      expense.description,
  };
}

/* ======================================================
   FORMAT API RESPONSE
====================================================== */

function formatExpense(
  expense: ExpenseRecord,
  names: ExpenseNames,
  today = getSriLankaToday(),
): ExpenseResponse {
  return {
    ...extractExpenseData(expense),

    id: expense._id.toString(),

    property: names.property,

    contractor: names.contractor,

    workOrder: names.workOrder,

    paymentStatus:
      calculatePaymentStatus(
        expense,
        today,
      ),

    createdAt:
      expense.createdAt.toISOString(),

    updatedAt:
      expense.updatedAt.toISOString(),
  };
}

/* ======================================================
   VALIDATE DATABASE RELATIONSHIPS
====================================================== */

async function validateRelationships(
  data: ExpenseData,
): Promise<ExpenseNames> {
  const [
    property,
    contractor,
    workOrder,
  ] = await Promise.all([
    Property.findById(
      data.propertyId,
    ).select("name"),

    data.contractorId
      ? Contractor.findById(
          data.contractorId,
        ).select("name")
      : Promise.resolve(null),

    data.workOrderId
      ? WorkOrder.findById(
          data.workOrderId,
        ).select(
          "title propertyId contractorId",
        )
      : Promise.resolve(null),
  ]);

  // Property must exist
  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  // Contractor is optional,
  // but must exist if selected
  if (
    data.contractorId &&
    !contractor
  ) {
    throw new ApiError(
      404,
      "Contractor not found.",
    );
  }

  // Work order is optional,
  // but must exist if selected
  if (
    data.workOrderId &&
    !workOrder
  ) {
    throw new ApiError(
      404,
      "Work order not found.",
    );
  }

  if (workOrder) {
    // Work order and expense
    // must belong to the same property
    if (
      workOrder.propertyId.toString() !==
      data.propertyId
    ) {
      throw new ApiError(
        400,
        "The selected work order does not belong to the selected property.",
      );
    }

    // If both have a contractor,
    // their contractor IDs must match
    if (
      data.contractorId &&
      workOrder.contractorId &&
      workOrder.contractorId.toString() !==
        data.contractorId
    ) {
      throw new ApiError(
        400,
        "The selected contractor does not match the work order contractor.",
      );
    }
  }

  validateExpenseRules(data);

  return {
    property: property.name,

    contractor:
      contractor?.name ?? "",

    workOrder:
      workOrder?.title ?? "",
  };
}

/* ======================================================
   RESOLVE RELATED RECORD NAMES
====================================================== */

async function resolveExpenseNames(
  expense: ExpenseDocument,
): Promise<ExpenseNames> {
  const [
    property,
    contractor,
    workOrder,
  ] = await Promise.all([
    Property.findById(
      expense.propertyId,
    ).select("name"),

    expense.contractorId
      ? Contractor.findById(
          expense.contractorId,
        ).select("name")
      : Promise.resolve(null),

    expense.workOrderId
      ? WorkOrder.findById(
          expense.workOrderId,
        ).select("title")
      : Promise.resolve(null),
  ]);

  return {
    property:
      property?.name ??
      "Unknown Property",

    contractor: expense.contractorId
      ? contractor?.name ??
        "Unknown Contractor"
      : "",

    workOrder: expense.workOrderId
      ? workOrder?.title ??
        "Unknown Work Order"
      : "",
  };
}

/* ======================================================
   CREATE EXPENSE
====================================================== */

export async function createExpense(
  input: CreateExpenseInput,
): Promise<ExpenseResponse> {
  const names =
    await validateRelationships(input);

  const expense =
    await Expense.create(
      toDatabaseData(input),
    );

  const paymentStatus = calculatePaymentStatus(expense);
  const dueDate = expense.dueDate ? formatDate(expense.dueDate) : null;
  const expenseId = expense._id.toString();

  await notifyManagement({
    title: paymentStatus === "Overdue"
      ? "Expense payment overdue"
      : "New expense recorded",
    message: `"${expense.title}" was recorded for "${names.property}". Amount: Rs. ${expense.amount.toLocaleString("en-LK")}. Payment status: ${paymentStatus}.${dueDate ? ` Due date: ${dueDate}.` : ""}`,
    category: "Expense",
    priority: paymentStatus === "Overdue" ? "High" : "Medium",
    entityId: expenseId,
    entityType: "Expense",
    // Use the same key as the future scheduled overdue alert.
    eventKey: paymentStatus === "Overdue"
      ? `expense:${expenseId}:overdue:${dueDate}`
      : `expense:${expenseId}:created`,
  });

  return formatExpense(
    expense,
    names,
  );
}

/* ======================================================
   GET ALL EXPENSES
====================================================== */

export async function getExpenses(
  query: ExpenseQuery,
): Promise<ExpenseListResponse> {
  const page = query.page ?? 1;

  const limit = query.limit ?? 10;

  const today = getSriLankaToday();

  const todayDate = toDate(today);

  const filter:
    mongoose.QueryFilter<ExpenseDocument> =
      {};

  const conditions:
    mongoose.QueryFilter<ExpenseDocument>[] =
      [];

  /* Property filter */

  if (query.propertyId) {
    filter.propertyId = toObjectId(
      query.propertyId,
    );
  }

  /* Contractor filter */

  if (query.contractorId) {
    filter.contractorId = toObjectId(
      query.contractorId,
    );
  }

  /* Work order filter */

  if (query.workOrderId) {
    filter.workOrderId = toObjectId(
      query.workOrderId,
    );
  }

  /* Category filter */

  if (query.category) {
    filter.category = query.category;
  }

  /* Payment method filter */

  if (query.paymentMethod) {
    filter.paymentMethod =
      query.paymentMethod;
  }

  /* Payment status filter */

  if (query.paymentStatus === "Paid") {
    filter.paymentStatus = "Paid";
  }

  if (query.paymentStatus === "Overdue") {
    filter.paymentStatus = "Pending";

    filter.dueDate = {
      $lt: todayDate,
    };
  }

  if (query.paymentStatus === "Pending") {
    filter.paymentStatus = "Pending";

    conditions.push({
      $or: [
        { dueDate: null },

        {
          dueDate: {
            $gte: todayDate,
          },
        },
      ],
    });
  }

  /* Date range filter */

  if (
    query.dateFrom ||
    query.dateTo
  ) {
    const dateFilter: {
      $gte?: Date;
      $lt?: Date;
    } = {};

    if (query.dateFrom) {
      dateFilter.$gte = toDate(
        query.dateFrom,
      );
    }

    if (query.dateTo) {
      const endDate = toDate(
        query.dateTo,
      );

      endDate.setUTCDate(
        endDate.getUTCDate() + 1,
      );

      dateFilter.$lt = endDate;
    }

    filter.expenseDate = dateFilter;
  }

  /* Search */

  if (query.search?.trim()) {
    const search =
      query.search.trim();

    const regex = new RegExp(
      escapeRegex(search),
      "i",
    );

    const [
      properties,
      contractors,
      workOrders,
    ] = await Promise.all([
      Property.find({
        name: regex,
      }).select("_id"),

      Contractor.find({
        $or: [
          { name: regex },
          { company: regex },
        ],
      }).select("_id"),

      WorkOrder.find({
        title: regex,
      }).select("_id"),
    ]);

    const searchConditions:
      mongoose.QueryFilter<ExpenseDocument>[] =
        [
          { title: regex },
          { description: regex },
          { invoiceNumber: regex },
          { category: regex },

          {
            propertyId: {
              $in: properties.map(
                (item) => item._id,
              ),
            },
          },

          {
            contractorId: {
              $in: contractors.map(
                (item) => item._id,
              ),
            },
          },

          {
            workOrderId: {
              $in: workOrders.map(
                (item) => item._id,
              ),
            },
          },
        ];

    if (
      mongoose.isObjectIdOrHexString(
        search,
      )
    ) {
      const searchId =
        toObjectId(search);

      searchConditions.push(
        { _id: searchId },
        { propertyId: searchId },
        { contractorId: searchId },
        { workOrderId: searchId },
      );
    }

    conditions.push({
      $or: searchConditions,
    });
  }

  if (conditions.length > 0) {
    filter.$and = conditions;
  }

  /* Retrieve expenses */

  const [
    expenses,
    total,
  ] = await Promise.all([
    Expense.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit),

    Expense.countDocuments(filter),
  ]);

  /* Batch relationship lookups */

  const propertyIds = [
    ...new Set(
      expenses.map(
        (item) =>
          item.propertyId.toString(),
      ),
    ),
  ];

  const contractorIds = [
    ...new Set(
      expenses.flatMap(
        (item) =>
          item.contractorId
            ? [
                item.contractorId.toString(),
              ]
            : [],
      ),
    ),
  ];

  const workOrderIds = [
    ...new Set(
      expenses.flatMap(
        (item) =>
          item.workOrderId
            ? [
                item.workOrderId.toString(),
              ]
            : [],
      ),
    ),
  ];

  const [
    properties,
    contractors,
    workOrders,
  ] = await Promise.all([
    Property.find({
      _id: {
        $in: propertyIds,
      },
    }).select("name"),

    Contractor.find({
      _id: {
        $in: contractorIds,
      },
    }).select("name"),

    WorkOrder.find({
      _id: {
        $in: workOrderIds,
      },
    }).select("title"),
  ]);

  /* Build lookup maps */

  const propertyMap = new Map(
    properties.map((item) => [
      item._id.toString(),
      item.name,
    ]),
  );

  const contractorMap = new Map(
    contractors.map((item) => [
      item._id.toString(),
      item.name,
    ]),
  );

  const workOrderMap = new Map(
    workOrders.map((item) => [
      item._id.toString(),
      item.title,
    ]),
  );

  /* Format final list */

  const formattedExpenses =
    expenses.map((item) =>
      formatExpense(
        item,
        {
          property:
            propertyMap.get(
              item.propertyId.toString(),
            ) ?? "Unknown Property",

          contractor: item.contractorId
            ? contractorMap.get(
                item.contractorId.toString(),
              ) ?? "Unknown Contractor"
            : "",

          workOrder: item.workOrderId
            ? workOrderMap.get(
                item.workOrderId.toString(),
              ) ?? "Unknown Work Order"
            : "",
        },
        today,
      ),
    );

  return {
    expenses: formattedExpenses,

    pagination: {
      page,
      limit,
      total,
      totalPages:
        Math.ceil(total / limit),
    },
  };
}

/* ======================================================
   GET SINGLE EXPENSE
====================================================== */

export async function getExpenseById(
  id: string,
): Promise<ExpenseResponse> {
  const validId =
    validateExpenseId(id);

  const expense =
    await Expense.findById(validId);

  if (!expense) {
    throw new ApiError(
      404,
      "Expense not found.",
    );
  }

  const names =
    await resolveExpenseNames(expense);

  return formatExpense(
    expense,
    names,
  );
}

/* ======================================================
   UPDATE EXPENSE
====================================================== */

export async function updateExpense(
  id: string,
  input: UpdateExpenseInput,
): Promise<ExpenseResponse> {
  const validId =
    validateExpenseId(id);

  const existing =
    await Expense.findById(validId);

  if (!existing) {
    throw new ApiError(
      404,
      "Expense not found.",
    );
  }

  const currentData =
    extractExpenseData(existing);

  const mergedData: ExpenseData = {
    ...currentData,
    ...input,
  };

  // Prevent reversal of paid status
  // through normal expense editing.
  if (
    currentData.paymentStatus === "Paid" &&
    mergedData.paymentStatus !== "Paid"
  ) {
    throw new ApiError(
      409,
      "A paid expense cannot be changed back to Pending.",
    );
  }

  const names =
    await validateRelationships(
      mergedData,
    );

  // Detect an intervening update using
  // the existing updatedAt timestamp.
  const updated =
    await Expense.findOneAndUpdate(
      {
        _id: validId,
        updatedAt: existing.updatedAt,
      },

      {
        $set: toDatabaseData(
          mergedData,
        ),
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

  if (!updated) {
    const stillExists =
      await Expense.exists({
        _id: validId,
      });

    if (!stillExists) {
      throw new ApiError(
        404,
        "Expense not found.",
      );
    }

    throw new ApiError(
      409,
      "Expense was modified by another request. Please refresh and try again.",
    );
  }

  // Compare both records using the same Sri Lanka calendar date.
  const today = getSriLankaToday();
  const previousStatus = calculatePaymentStatus(existing, today);
  const paymentStatus = calculatePaymentStatus(updated, today);
  const previousDueDate = existing.dueDate ? formatDate(existing.dueDate) : null;
  const dueDate = updated.dueDate ? formatDate(updated.dueDate) : null;

  // A newly overdue due date receives one alert per expense/due date.
  const newlyOverdue = paymentStatus === "Overdue" &&
    (previousStatus !== "Overdue" || previousDueDate !== dueDate);

  if (previousStatus !== paymentStatus || newlyOverdue) {
    const expenseId = updated._id.toString();

    await notifyManagement({
      title: paymentStatus === "Paid"
        ? "Expense payment completed"
        : newlyOverdue
          ? "Expense payment overdue"
          : "Payment status updated",
      message: `"${updated.title}". Amount: Rs. ${updated.amount.toLocaleString("en-LK")}. ${previousStatus === paymentStatus ? `Payment status: ${paymentStatus}.` : `Payment status: ${previousStatus} to ${paymentStatus}.`}${dueDate ? ` Due date: ${dueDate}.` : ""}`,
      category: "Expense",
      priority: newlyOverdue ? "High" : "Medium",
      entityId: expenseId,
      entityType: "Expense",
      eventKey: newlyOverdue
        ? `expense:${expenseId}:overdue:${dueDate}`
        : `expense:${expenseId}:status:${updated.updatedAt.getTime()}:${paymentStatus}`,
    });
  }

  return formatExpense(
    updated,
    names,
  );
}

/* ======================================================
   DELETE EXPENSE
====================================================== */

export async function deleteExpense(
  id: string,
): Promise<void> {
  const validId =
    validateExpenseId(id);

  // Delete only unpaid expenses.
  // The status check is part of
  // the atomic database operation.
  const deleted =
    await Expense.findOneAndDelete({
      _id: validId,

      paymentStatus: "Pending",
    });

  if (deleted) {
    await notifyManagement({
      title: "Expense deleted",
      message: `"${deleted.title}" was deleted.`,
      category: "Expense",
      priority: "High",
      entityId: null,
      entityType: null,
      eventKey: `expense:${deleted._id.toString()}:deleted`,
    });

    return;
  }

  const existing =
    await Expense.findById(
      validId,
    ).select("paymentStatus");

  if (!existing) {
    throw new ApiError(
      404,
      "Expense not found.",
    );
  }

  if (
    existing.paymentStatus === "Paid"
  ) {
    throw new ApiError(
      409,
      "Paid expenses cannot be deleted.",
    );
  }

  throw new ApiError(
    409,
    "Expense status changed. Please refresh and try again.",
  );
}
