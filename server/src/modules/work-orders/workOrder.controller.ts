
import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as workOrderService from "./workOrder.service.js";

import {
  validateWorkOrderId,
  validateCreateWorkOrder,
  validateUpdateWorkOrder,
  validateWorkOrderQuery,
} from "./workOrder.validation.js";

// CREATE WORK ORDER

export async function createWorkOrder(
  req: Request,
  res: Response,
): Promise<void> {
  const input = validateCreateWorkOrder(
    req.body,
  );

  const workOrder =
    await workOrderService.createWorkOrder(
      input,
    );

  ApiResponse.success(
    res,
    201,
    "Work order created successfully.",
    workOrder,
  );
}

// GET ALL WORK ORDERS

export async function getWorkOrders(
  req: Request,
  res: Response,
): Promise<void> {
  const query = validateWorkOrderQuery(
    req.query,
  );

  const result =
    await workOrderService.getWorkOrders(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Work orders retrieved successfully.",
    result,
  );
}

// GET SINGLE WORK ORDER

export async function getWorkOrderById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateWorkOrderId(
    req.params.id,
  );

  const workOrder =
    await workOrderService.getWorkOrderById(
      id,
    );

  ApiResponse.success(
    res,
    200,
    "Work order retrieved successfully.",
    workOrder,
  );
}

// UPDATE WORK ORDER

export async function updateWorkOrder(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateWorkOrderId(
    req.params.id,
  );

  const input = validateUpdateWorkOrder(
    req.body,
  );

  const workOrder =
    await workOrderService.updateWorkOrder(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Work order updated successfully.",
    workOrder,
  );
}

// DELETE WORK ORDER

export async function deleteWorkOrder(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateWorkOrderId(
    req.params.id,
  );

  await workOrderService.deleteWorkOrder(
    id,
  );

  ApiResponse.success(
    res,
    200,
    "Work order deleted successfully.",
  );
}
