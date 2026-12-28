
import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as maintenanceService from "./maintenance.service.js";

import {
  validateMaintenanceId,
  validateCreateMaintenance,
  validateUpdateMaintenance,
  validateMaintenanceQuery,
} from "./maintenance.validation.js";

// CREATE MAINTENANCE REQUEST

export async function createMaintenance(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateMaintenance(
    req.body,
  );

  const request =
    await maintenanceService.createMaintenance(
      input,
    );

  ApiResponse.success(
    res,
    201,
    "Maintenance request created successfully.",
    request,
  );
}

// GET ALL MAINTENANCE REQUESTS

export async function getMaintenanceRequests(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validateMaintenanceQuery(
    req.query,
  );

  const result =
    await maintenanceService.getMaintenanceRequests(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Maintenance requests retrieved successfully.",
    result,
  );
}

// GET MAINTENANCE REQUEST BY ID

export async function getMaintenanceById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateMaintenanceId(
    req.params.id,
  );

  const request =
    await maintenanceService.getMaintenanceById(
      id,
    );

  ApiResponse.success(
    res,
    200,
    "Maintenance request retrieved successfully.",
    request,
  );
}

// UPDATE MAINTENANCE REQUEST

export async function updateMaintenance(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateMaintenanceId(
    req.params.id,
  );

  const input = validateUpdateMaintenance(
    req.body,
  );

  const request =
    await maintenanceService.updateMaintenance(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Maintenance request updated successfully.",
    request,
  );
}

// DELETE MAINTENANCE REQUEST

export async function deleteMaintenance(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateMaintenanceId(
    req.params.id,
  );

  await maintenanceService.deleteMaintenance(
    id,
  );

  ApiResponse.success(
    res,
    200,
    "Maintenance request deleted successfully.",
  );
}
