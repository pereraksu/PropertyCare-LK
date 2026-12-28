import type {
  Request,
  Response,
} from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

import * as propertyService from "./property.service.js";

import {
  validateCreateProperty,
  validateUpdateProperty,
  validatePropertyQuery,
} from "./property.validation.js";

function getPropertyId(req: Request): string {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ApiError(
      400,
      "Invalid property ID.",
    );
  }

  return id;
}

export async function createProperty(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateProperty(req.body);

  const property =
    await propertyService.createProperty(input);

  ApiResponse.success(
    res,
    201,
    "Property created successfully.",
    property,
  );
}

export async function getProperties(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validatePropertyQuery(req.query);

  const result =
    await propertyService.getProperties(query);

  ApiResponse.success(
    res,
    200,
    "Properties retrieved successfully.",
    result,
  );
}

export async function getPropertyById(
  req: Request,
  res: Response,
): Promise<void> {
  const property =
    await propertyService.getPropertyById(
      getPropertyId(req),
    );

  ApiResponse.success(
    res,
    200,
    "Property retrieved successfully.",
    property,
  );
}

export async function updateProperty(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateUpdateProperty(req.body);

  const property =
    await propertyService.updateProperty(
      getPropertyId(req),
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Property updated successfully.",
    property,
  );
}

export async function deleteProperty(
  req: Request,
  res: Response,
): Promise<void> {
  await propertyService.deleteProperty(
    getPropertyId(req),
  );

  ApiResponse.success(
    res,
    200,
    "Property deleted successfully.",
  );
}