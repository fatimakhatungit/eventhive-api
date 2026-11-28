
import type { Response } from "express";

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
};

const sendResponse = <T>(
  res: Response,
  responseData: TResponse<T>,
) => {
  const response: Record<string, unknown> = {
    success: responseData.success,
    message: responseData.message,
  };

  if (responseData.success) {
    response.data = responseData.data;
  } else if (responseData.errors !== undefined) {
    response.errors = responseData.errors;
  }

  res.status(responseData.statusCode).json(response);
};

export default sendResponse;
