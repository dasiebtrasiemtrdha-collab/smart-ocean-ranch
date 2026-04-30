import type { Request, Response } from 'express';

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ code: 1, message: `接口不存在: ${req.method} ${req.originalUrl}` });
}
