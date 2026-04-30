import type { Response } from 'express';

export function ok<T>(res: Response, data: T, message = 'success') {
  return res.json({ code: 0, message, data });
}
