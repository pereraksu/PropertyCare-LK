import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as unitService from "./unit.service.js";

import {
  validateUnitId,
  validateCreateUnit,
  validateUpdateUnit,
  validateUnitQuery,
} from "./unit.validation.js";

// CREATE UNIT

export async function createUnit(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateUnit(
    req.body,
  );

  const unit =
    await unitService.createUnit(input);

  ApiResponse.success(
    res,
    201,
    "Unit created successfully.",
    unit,
  );
}

// GET ALL UNITS

export async function getUnits(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validateUnitQuery(
    req.query,
  );

  const result =
    await unitService.getUnits(query);

  ApiResponse.success(
    res,
    200,
    "Units retrieved successfully.",
    result,
  );
}

// GET SINGLE UNIT

export async function getUnitById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateUnitId(
    req.params.id,
  );

  const unit =
    await unitService.getUnitById(id);

  ApiResponse.success(
    res,
    200,
    "Unit retrieved successfully.",
    unit,
  );
}

// UPDATE UNIT

export async function updateUnit(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateUnitId(
    req.params.id,
  );

  const input = validateUpdateUnit(
    req.body,
  );

  const unit =
    await unitService.updateUnit(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Unit updated successfully.",
    unit,
  );
}

// DELETE UNIT

export async function deleteUnit(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateUnitId(
    req.params.id,
  );

  await unitService.deleteUnit(id);

  ApiResponse.success(
    res,
    200,
    "Unit deleted successfully.",
  );
}