
import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as contractorService from "./contractor.service.js";

import {
  validateContractorId,
  validateCreateContractor,
  validateUpdateContractor,
  validateContractorQuery,
} from "./contractor.validation.js";

// Create contractor

export async function createContractor(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateContractor(
    req.body,
  );

  const contractor =
    await contractorService.createContractor(
      input,
    );

  ApiResponse.success(
    res,
    201,
    "Contractor created successfully.",
    contractor,
  );
}

// Get all contractors

export async function getContractors(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validateContractorQuery(
    req.query,
  );

  const result =
    await contractorService.getContractors(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Contractors retrieved successfully.",
    result,
  );
}

// Get contractor by ID

export async function getContractorById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateContractorId(
    req.params.id,
  );

  const contractor =
    await contractorService.getContractorById(
      id,
    );

  ApiResponse.success(
    res,
    200,
    "Contractor retrieved successfully.",
    contractor,
  );
}

// Update contractor

export async function updateContractor(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateContractorId(
    req.params.id,
  );

  const input = validateUpdateContractor(
    req.body,
  );

  const contractor =
    await contractorService.updateContractor(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Contractor updated successfully.",
    contractor,
  );
}

// Delete contractor

export async function deleteContractor(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateContractorId(
    req.params.id,
  );

  await contractorService.deleteContractor(
    id,
  );

  ApiResponse.success(
    res,
    200,
    "Contractor deleted successfully.",
  );
}
