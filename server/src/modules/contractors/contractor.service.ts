import mongoose from "mongoose";

import type {
  HydratedDocument,
} from "mongoose";

import Contractor from "./contractor.model.js";

import type {
  ContractorDocument,
} from "./contractor.model.js";

import Quotation from "../quotations/quotation.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import Expense from "../expenses/expense.model.js";

import type {
  CreateContractorInput,
  UpdateContractorInput,
  ContractorResponse,
  ContractorQuery,
  ContractorListResponse,
} from "./contractor.types.js";

// Contractor document type

type ContractorDoc =
  HydratedDocument<ContractorDocument>;

// Validate MongoDB ID

function validateId(id: string): void {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(
      400,
      "Invalid contractor ID.",
    );
  }
}

// Escape special regex characters

function escapeRegex(value: string): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

// Format contractor API response

function formatContractor(
  contractor: ContractorDoc,
): ContractorResponse {
  return {
    id: contractor._id.toString(),

    name: contractor.name,

    company: contractor.company,

    specialization:
      contractor.specialization,

    phone: contractor.phone,

    email: contractor.email,

    address: contractor.address,

    status: contractor.status,

    experience: contractor.experience,

    completedJobs:
      contractor.completedJobs,

    rating: contractor.rating,

    registeredDate:
      contractor.registeredDate
        .toISOString()
        .slice(0, 10),

    notes: contractor.notes,

    createdAt: contractor.createdAt,

    updatedAt: contractor.updatedAt,
  };
}

// Create contractor

export async function createContractor(
  input: CreateContractorInput,
): Promise<ContractorResponse> {
  const contractor = await Contractor.create({
    ...input,

    registeredDate: new Date(
      `${input.registeredDate}T00:00:00.000Z`,
    ),
  });

  await notifyManagement({
    title: "New contractor added",
    message: `"${contractor.name}" was registered. Specialization: ${contractor.specialization}. Status: ${contractor.status}.`,
    category: "Contractor",
    priority: "Medium",
    entityId: contractor._id.toString(),
    entityType: "Contractor",
    eventKey: `contractor:${contractor._id.toString()}:created`,
  });

  return formatContractor(contractor);
}

// Get all contractors

export async function getContractors(
  query: ContractorQuery = {},
): Promise<ContractorListResponse> {
  const page = query.page ?? 1;

  const limit = query.limit ?? 10;

  const skip = (page - 1) * limit;

  const filter: mongoose.QueryFilter<
    ContractorDocument
  > = {};

  // Filter by specialization

  if (query.specialization) {
    filter.specialization =
      query.specialization;
  }

  // Filter by status

  if (query.status) {
    filter.status = query.status;
  }

  // Search contractors

  if (query.search?.trim()) {
    const search = query.search.trim();

    const regex = new RegExp(
      escapeRegex(search),
      "i",
    );

    filter.$or = [
      { name: regex },
      { company: regex },
      { specialization: regex },
      { phone: regex },
      { email: regex },
      { address: regex },
      { notes: regex },
    ];

    // Search by exact MongoDB ID

    if (
      mongoose.isObjectIdOrHexString(search)
    ) {
      filter.$or.push({
        _id: new mongoose.Types.ObjectId(
          search,
        ),
      });
    }
  }

  // Fetch contractors and document count

  const [contractors, total] =
    await Promise.all([
      Contractor.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .exec(),

      Contractor.countDocuments(filter).exec(),
    ]);

  return {
    contractors: contractors.map(
      formatContractor,
    ),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Get contractor by ID

export async function getContractorById(
  id: string,
): Promise<ContractorResponse> {
  validateId(id);

  const contractor =
    await Contractor.findById(id);

  if (!contractor) {
    throw new ApiError(
      404,
      "Contractor not found.",
    );
  }

  return formatContractor(contractor);
}

// Update contractor

export async function updateContractor(
  id: string,
  input: UpdateContractorInput,
): Promise<ContractorResponse> {
  validateId(id);

  const {
    registeredDate,
    ...remainingFields
  } = input;

  const updateData: Partial<
    Omit<ContractorDocument, "createdAt" | "updatedAt">
  > = {
    ...remainingFields,
  };

  if (registeredDate !== undefined) {
    updateData.registeredDate = new Date(
      `${registeredDate}T00:00:00.000Z`,
    );
  }

  const previous = input.status !== undefined
    ? await Contractor.findById(id).select("status")
    : null;

  const contractor =
    await Contractor.findByIdAndUpdate(
      id,

      {
        $set: updateData,
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

  if (!contractor) {
    throw new ApiError(
      404,
      "Contractor not found.",
    );
  }

  if (previous && previous.status !== contractor.status) {
    await notifyManagement({
      title: contractor.status === "Inactive"
        ? "Contractor became inactive"
        : "Contractor status updated",
      message: `"${contractor.name}": status changed from ${previous.status} to ${contractor.status}.`,
      category: "Contractor",
      priority: contractor.status === "Inactive" ? "High" : "Medium",
      entityId: contractor._id.toString(),
      entityType: "Contractor",
      eventKey: `contractor:${contractor._id.toString()}:status:${contractor.updatedAt.getTime()}:${contractor.status}`,
    });
  }

  return formatContractor(contractor);
}

// Delete contractor

export async function deleteContractor(
  id: string,
): Promise<void> {
  validateId(id);

  const existing = await Contractor.findById(id);

  if (!existing) {
    throw new ApiError(404, "Contractor not found.");
  }

  // Check for linked expenses.

const hasExpenses = await Expense.exists({
  contractorId: existing._id,
});

 if (hasExpenses) {
   throw new ApiError(
     409,
     "Cannot delete this contractor because it has expenses.",
   );
 }

  const hasQuotations = await Quotation.exists({
    contractorId: existing._id,
  });

  if (hasQuotations) {
    throw new ApiError(
      409,
      "Cannot delete this contractor because it has quotations.",
    );
  }

  if (await WorkOrder.exists({ contractorId: existing._id })) {
    throw new ApiError(409, "Cannot delete this contractor because it has work orders.");
  }

  const contractor =
    await Contractor.findByIdAndDelete(id);

  if (!contractor) {
    throw new ApiError(
      404,
      "Contractor not found.",
    );
  }

  await notifyManagement({
    title: "Contractor deleted",
    message: `"${contractor.name}" was deleted.`,
    category: "Contractor",
    priority: "High",
    entityId: null,
    entityType: null,
    eventKey: `contractor:${contractor._id.toString()}:deleted`,
  });
}
