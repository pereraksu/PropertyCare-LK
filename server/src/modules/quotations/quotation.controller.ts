
import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as quotationService from "./quotation.service.js";

import {
  validateQuotationId,
  validateCreateQuotation,
  validateUpdateQuotation,
  validateQuotationQuery,
} from "./quotation.validation.js";

// CREATE quotation
// POST /api/quotations

export async function createQuotation(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateQuotation(
    req.body,
  );

  const quotation =
    await quotationService.createQuotation(
      input,
    );

  ApiResponse.success(
    res,
    201,
    "Quotation created successfully.",
    quotation,
  );
}

// GET all quotations
// GET /api/quotations

export async function getQuotations(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validateQuotationQuery(
    req.query,
  );

  const result =
    await quotationService.getQuotations(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Quotations retrieved successfully.",
    result,
  );
}

// GET single quotation
// GET /api/quotations/:id

export async function getQuotationById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateQuotationId(
    req.params.id,
  );

  const quotation =
    await quotationService.getQuotationById(
      id,
    );

  ApiResponse.success(
    res,
    200,
    "Quotation retrieved successfully.",
    quotation,
  );
}

// UPDATE quotation
// PATCH /api/quotations/:id

export async function updateQuotation(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateQuotationId(
    req.params.id,
  );

  const input = validateUpdateQuotation(
    req.body,
  );

  const quotation =
    await quotationService.updateQuotation(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Quotation updated successfully.",
    quotation,
  );
}

// DELETE quotation
// DELETE /api/quotations/:id

export async function deleteQuotation(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateQuotationId(
    req.params.id,
  );

  await quotationService.deleteQuotation(
    id,
  );

  ApiResponse.success(
    res,
    200,
    "Quotation deleted successfully.",
  );
}
