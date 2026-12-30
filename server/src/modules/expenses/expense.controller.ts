import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as expenseService from "./expense.service.js";

import {
  validateExpenseId,
  validateCreateExpense,
  validateUpdateExpense,
  validateExpenseQuery,
} from "./expense.validation.js";

/* ======================================================
   CREATE EXPENSE
====================================================== */

export async function createExpense(
  req: Request,
  res: Response,
): Promise<void> {
  const input =
    validateCreateExpense(req.body);

  const expense =
    await expenseService.createExpense(
      input,
    );

  ApiResponse.success(
    res,
    201,
    "Expense created successfully.",
    expense,
  );
}

/* ======================================================
   GET ALL EXPENSES
====================================================== */

export async function getExpenses(
  req: Request,
  res: Response,
): Promise<void> {
  const query =
    validateExpenseQuery(req.query);

  const result =
    await expenseService.getExpenses(
      query,
    );

  ApiResponse.success(
    res,
    200,
    "Expenses retrieved successfully.",
    result,
  );
}

/* ======================================================
   GET SINGLE EXPENSE
====================================================== */

export async function getExpenseById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateExpenseId(
    req.params.id,
  );

  const expense =
    await expenseService.getExpenseById(
      id,
    );

  ApiResponse.success(
    res,
    200,
    "Expense retrieved successfully.",
    expense,
  );
}

/* ======================================================
   UPDATE EXPENSE
====================================================== */

export async function updateExpense(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateExpenseId(
    req.params.id,
  );

  const input =
    validateUpdateExpense(req.body);

  const expense =
    await expenseService.updateExpense(
      id,
      input,
    );

  ApiResponse.success(
    res,
    200,
    "Expense updated successfully.",
    expense,
  );
}

/* ======================================================
   DELETE EXPENSE
====================================================== */

export async function deleteExpense(
  req: Request,
  res: Response,
): Promise<void> {
  const id = validateExpenseId(
    req.params.id,
  );

  await expenseService.deleteExpense(id);

  ApiResponse.success(
    res,
    200,
    "Expense deleted successfully.",
  );
}