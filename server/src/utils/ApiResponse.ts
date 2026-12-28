import type { Response } from "express";

import type {
  ApiSuccessResponse,
} from "../shared/types/api.types.js";

export class ApiResponse {
  static success<T>(
    res: Response,
    statusCode: number,
    message: string,
    data?: T,
  ): Response {
    const response: ApiSuccessResponse<T> = {
      success: true,
      message,
      ...(data !== undefined ? { data } : {}),
    };

    return res.status(statusCode).json(response);
  }
}