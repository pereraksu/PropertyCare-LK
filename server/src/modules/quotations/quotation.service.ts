import mongoose, {
  type HydratedDocument,
} from "mongoose";

import Quotation, {
  type QuotationDocument,
} from "./quotation.model.js";

import Property from "../properties/property.model.js";
import Maintenance from "../maintenance/maintenance.model.js";
import Contractor from "../contractors/contractor.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import {
  validateQuotationDates,
} from "./quotation.validation.js";

import type {
  CreateQuotationInput,
  UpdateQuotationInput,
  QuotationResponse,
  QuotationQuery,
  QuotationListResponse,
} from "./quotation.types.js";

type QuotationDoc =
  HydratedDocument<QuotationDocument>;

// Validate ObjectId

function validateId(
  id: string,
  fieldName: string,
): void {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(
      400,
      `Invalid ${fieldName}.`,
    );
  }
}

// Escape search regular expressions

function escapeRegex(
  value: string,
): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

// Format database document for frontend

function formatQuotation(
  quotation: QuotationDoc,
  propertyName: string,
  maintenanceTitle: string,
  contractorName: string,
): QuotationResponse {
  return {
    id: quotation._id.toString(),

    title: quotation.title,

    propertyId:
      quotation.propertyId.toString(),

    property: propertyName,

    maintenanceRequestId:
      quotation.maintenanceRequestId.toString(),

    maintenanceRequest: maintenanceTitle,

    contractorId:
      quotation.contractorId.toString(),

    contractor: contractorName,

    amount: quotation.amount,

    quotationDate: quotation.quotationDate
      .toISOString()
      .slice(0, 10),

    validUntil: quotation.validUntil
      .toISOString()
      .slice(0, 10),

    status: quotation.status,

    description: quotation.description,

    notes: quotation.notes,

    createdAt: quotation.createdAt,

    updatedAt: quotation.updatedAt,
  };
}

// Validate database relationships

async function validateRelationships(
  propertyId: string,
  maintenanceRequestId: string,
  contractorId: string,
) {
  validateId(propertyId, "property ID");

  validateId(
    maintenanceRequestId,
    "maintenance request ID",
  );

  validateId(
    contractorId,
    "contractor ID",
  );

  const [
    property,
    maintenanceRequest,
    contractor,
  ] = await Promise.all([
    Property.findById(propertyId),

    Maintenance.findById(
      maintenanceRequestId,
    ),

    Contractor.findById(contractorId),
  ]);

  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  if (!maintenanceRequest) {
    throw new ApiError(
      404,
      "Maintenance request not found.",
    );
  }

  if (!contractor) {
    throw new ApiError(
      404,
      "Contractor not found.",
    );
  }

  if (
    !maintenanceRequest.propertyId.equals(
      property._id,
    )
  ) {
    throw new ApiError(
      400,
      "The selected maintenance request does not belong to the selected property.",
    );
  }

  return {
    property,
    maintenanceRequest,
    contractor,
  };
}

// Resolve related display names

async function resolveQuotation(
  quotation: QuotationDoc,
): Promise<QuotationResponse> {
  const [
    property,
    maintenanceRequest,
    contractor,
  ] = await Promise.all([
    Property.findById(
      quotation.propertyId,
    ).select("name"),

    Maintenance.findById(
      quotation.maintenanceRequestId,
    ).select("title"),

    Contractor.findById(
      quotation.contractorId,
    ).select("name"),
  ]);

  return formatQuotation(
    quotation,
    property?.name ?? "Unknown Property",
    maintenanceRequest?.title ??
      "Unknown Maintenance Request",
    contractor?.name ??
      "Unknown Contractor",
  );
}

// CREATE quotation

export async function createQuotation(
  input: CreateQuotationInput,
): Promise<QuotationResponse> {
  validateQuotationDates(
    input.quotationDate,
    input.validUntil,
  );

  const {
    property,
    maintenanceRequest,
    contractor,
  } = await validateRelationships(
    input.propertyId,
    input.maintenanceRequestId,
    input.contractorId,
  );

  const quotation = await Quotation.create({
    ...input,

    propertyId: property._id,

    maintenanceRequestId:
      maintenanceRequest._id,

    contractorId: contractor._id,

    quotationDate: new Date(
      `${input.quotationDate}T00:00:00.000Z`,
    ),

    validUntil: new Date(
      `${input.validUntil}T00:00:00.000Z`,
    ),
  });

  await notifyManagement({
    title: "New quotation received",
    message: `"${quotation.title}" was created for "${property.name}". Status: ${quotation.status}.`,
    category: "Quotation",
    priority: "Medium",
    entityId: quotation._id.toString(),
    entityType: "Quotation",
    eventKey: `quotation:${quotation._id.toString()}:created`,
  });

  return formatQuotation(
    quotation,
    property.name,
    maintenanceRequest.title,
    contractor.name,
  );
}

// GET quotations with filters

export async function getQuotations(
  query: QuotationQuery = {},
): Promise<QuotationListResponse> {
  const page = query.page ?? 1;

  const limit = query.limit ?? 10;

  const skip = (page - 1) * limit;

  const filter: mongoose.QueryFilter<
    QuotationDocument
  > = {};

  // Property filter

  if (query.propertyId) {
    validateId(
      query.propertyId,
      "property ID",
    );

    filter.propertyId =
      new mongoose.Types.ObjectId(
        query.propertyId,
      );
  }

  // Maintenance request filter

  if (query.maintenanceRequestId) {
    validateId(
      query.maintenanceRequestId,
      "maintenance request ID",
    );

    filter.maintenanceRequestId =
      new mongoose.Types.ObjectId(
        query.maintenanceRequestId,
      );
  }

  // Contractor filter

  if (query.contractorId) {
    validateId(
      query.contractorId,
      "contractor ID",
    );

    filter.contractorId =
      new mongoose.Types.ObjectId(
        query.contractorId,
      );
  }

  // Status filter

  if (query.status) {
    filter.status = query.status;
  }

  // Search filter

  if (query.search) {
    const search = query.search.trim();

    if (search) {
      const regex = new RegExp(
        escapeRegex(search),
        "i",
      );

      const [
        matchingProperties,
        matchingMaintenanceRequests,
        matchingContractors,
      ] = await Promise.all([
        Property.find({
          name: regex,
        }).select("_id"),

        Maintenance.find({
          title: regex,
        }).select("_id"),

        Contractor.find({
          $or: [
            { name: regex },
            { company: regex },
          ],
        }).select("_id"),
      ]);

      filter.$or = [
        { title: regex },

        { description: regex },

        { notes: regex },

        {
          propertyId: {
            $in: matchingProperties.map(
              (property) => property._id,
            ),
          },
        },

        {
          maintenanceRequestId: {
            $in:
              matchingMaintenanceRequests.map(
                (request) => request._id,
              ),
          },
        },

        {
          contractorId: {
            $in: matchingContractors.map(
              (contractor) =>
                contractor._id,
            ),
          },
        },
      ];

      if (
        mongoose.isObjectIdOrHexString(
          search,
        )
      ) {
        filter.$or.push({
          _id: new mongoose.Types.ObjectId(
            search,
          ),
        });
      }
    }
  }

  // Retrieve quotations and total count

  const [quotations, total] =
    await Promise.all([
      Quotation.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .exec(),

      Quotation.countDocuments(filter),
    ]);

  // Collect related document IDs

  const propertyIds = [
    ...new Set(
      quotations.map((quotation) =>
        quotation.propertyId.toString(),
      ),
    ),
  ];

  const maintenanceRequestIds = [
    ...new Set(
      quotations.map((quotation) =>
        quotation.maintenanceRequestId.toString(),
      ),
    ),
  ];

  const contractorIds = [
    ...new Set(
      quotations.map((quotation) =>
        quotation.contractorId.toString(),
      ),
    ),
  ];

  // Retrieve related records in batches

  const [
    properties,
    maintenanceRequests,
    contractors,
  ] = await Promise.all([
    Property.find({
      _id: { $in: propertyIds },
    }).select("name"),

    Maintenance.find({
      _id: {
        $in: maintenanceRequestIds,
      },
    }).select("title"),

    Contractor.find({
      _id: { $in: contractorIds },
    }).select("name"),
  ]);

  // Create lookup maps

  const propertyMap = new Map(
    properties.map((property) => [
      property._id.toString(),
      property.name,
    ]),
  );

  const maintenanceMap = new Map(
    maintenanceRequests.map(
      (request) => [
        request._id.toString(),
        request.title,
      ],
    ),
  );

  const contractorMap = new Map(
    contractors.map((contractor) => [
      contractor._id.toString(),
      contractor.name,
    ]),
  );

  // Format response

  const formattedQuotations =
    quotations.map((quotation) =>
      formatQuotation(
        quotation,

        propertyMap.get(
          quotation.propertyId.toString(),
        ) ?? "Unknown Property",

        maintenanceMap.get(
          quotation.maintenanceRequestId.toString(),
        ) ?? "Unknown Maintenance Request",

        contractorMap.get(
          quotation.contractorId.toString(),
        ) ?? "Unknown Contractor",
      ),
    );

  return {
    quotations: formattedQuotations,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// GET single quotation

export async function getQuotationById(
  id: string,
): Promise<QuotationResponse> {
  validateId(id, "quotation ID");

  const quotation =
    await Quotation.findById(id);

  if (!quotation) {
    throw new ApiError(
      404,
      "Quotation not found.",
    );
  }

  return resolveQuotation(quotation);
}

// UPDATE quotation

export async function updateQuotation(
  id: string,
  input: UpdateQuotationInput,
): Promise<QuotationResponse> {
  validateId(id, "quotation ID");

  const existingQuotation =
    await Quotation.findById(id);

  if (!existingQuotation) {
    throw new ApiError(
      404,
      "Quotation not found.",
    );
  }

  // Merge existing and updated references

  const propertyId =
    input.propertyId ??
    existingQuotation.propertyId.toString();

  const maintenanceRequestId =
    input.maintenanceRequestId ??
    existingQuotation.maintenanceRequestId.toString();

  const contractorId =
    input.contractorId ??
    existingQuotation.contractorId.toString();

  const protectedFieldsChanged =
    !existingQuotation.propertyId.equals(propertyId) ||
    !existingQuotation.maintenanceRequestId.equals(maintenanceRequestId) ||
    !existingQuotation.contractorId.equals(contractorId) ||
    (input.amount !== undefined && input.amount !== existingQuotation.amount) ||
    (input.status !== undefined && input.status !== existingQuotation.status);

  if (protectedFieldsChanged) {
    if (await WorkOrder.exists({ quotationId: existingQuotation._id })) {
      throw new ApiError(409, "Cannot change the relationships, amount or status of a quotation with work orders.");
    }
  }

  // Merge existing and updated dates

  const quotationDate =
    input.quotationDate ??
    existingQuotation.quotationDate
      .toISOString()
      .slice(0, 10);

  const validUntil =
    input.validUntil ??
    existingQuotation.validUntil
      .toISOString()
      .slice(0, 10);

  validateQuotationDates(
    quotationDate,
    validUntil,
  );

  const {
    property,
    maintenanceRequest,
    contractor,
  } = await validateRelationships(
    propertyId,
    maintenanceRequestId,
    contractorId,
  );

  // Update database document

  const updatedQuotation =
    await Quotation.findByIdAndUpdate(
      id,

      {
        $set: {
          ...input,

          propertyId: property._id,

          maintenanceRequestId:
            maintenanceRequest._id,

          contractorId: contractor._id,

          quotationDate: new Date(
            `${quotationDate}T00:00:00.000Z`,
          ),

          validUntil: new Date(
            `${validUntil}T00:00:00.000Z`,
          ),
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

  if (!updatedQuotation) {
    throw new ApiError(
      404,
      "Quotation not found.",
    );
  }

  if (existingQuotation.status !== updatedQuotation.status) {
    await notifyManagement({
      title: updatedQuotation.status === "Approved"
        ? "Quotation approved"
        : updatedQuotation.status === "Rejected"
          ? "Quotation rejected"
          : "Quotation status updated",
      message: `"${updatedQuotation.title}": status changed from ${existingQuotation.status} to ${updatedQuotation.status}.`,
      category: "Quotation",
      priority: updatedQuotation.status === "Pending" ? "Medium" : "High",
      entityId: updatedQuotation._id.toString(),
      entityType: "Quotation",
      eventKey: `quotation:${updatedQuotation._id.toString()}:status:${updatedQuotation.updatedAt.getTime()}:${updatedQuotation.status}`,
    });
  }

  return formatQuotation(
    updatedQuotation,
    property.name,
    maintenanceRequest.title,
    contractor.name,
  );
}

// DELETE quotation

export async function deleteQuotation(
  id: string,
): Promise<void> {
  validateId(id, "quotation ID");

  const existing = await Quotation.findById(id);
  if (!existing) {
    throw new ApiError(404, "Quotation not found.");
  }

  if (await WorkOrder.exists({ quotationId: existing._id })) {
    throw new ApiError(409, "Cannot delete this quotation because it has work orders.");
  }

  const quotation =
    await Quotation.findByIdAndDelete(id);

  if (!quotation) {
    throw new ApiError(
      404,
      "Quotation not found.",
    );
  }

  await notifyManagement({
    title: "Quotation deleted",
    message: `"${quotation.title}" was deleted.`,
    category: "Quotation",
    priority: "High",
    entityId: null,
    entityType: null,
    eventKey: `quotation:${quotation._id.toString()}:deleted`,
  });
}
