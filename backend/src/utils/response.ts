import { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const success = <T>(
  res: Response,
  data: T,
  message?: string,
  status: number = 200
) => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    ...(message && { message })
  };
  return res.status(status).json(response);
};

export const paginated = <T>(
  res: Response,
  { items, meta }: PaginatedResponse<T>,
  message?: string
) => {
  const response: ApiResponse<T[]> = {
    success: true,
    data: items,
    meta,
    ...(message && { message })
  };
  return res.status(200).json(response);
};

export const created = <T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully'
) => {
  return success(res, data, message, 201);
};

export const noContent = (res: Response) => {
  return res.status(204).send();
};

export const badRequest = (res: Response, message: string = 'Bad request') => {
  const response: ApiResponse = {
    success: false,
    error: message
  };
  return res.status(400).json(response);
};
