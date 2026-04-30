import { ZodError } from 'zod';
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError.js';

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ code: 1, message: error.issues.map((issue) => issue.message).join('; ') });
  }

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ code: 1, message: error.message });
  }

  if (error && typeof error === 'object' && 'statusCode' in error) {
    const statusCode = Number((error as { statusCode?: number }).statusCode) || 400;
    const message = error instanceof Error ? error.message : '请求体解析失败';
    return res.status(statusCode).json({ code: 1, message });
  }

  console.error(error);
  return res.status(500).json({ code: 1, message: '服务器内部错误' });
}
