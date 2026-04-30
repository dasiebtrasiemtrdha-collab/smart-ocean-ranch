import type { Request, Response } from 'express';
import { dashboardService } from '../services/dashboard.service.js';
import { ok } from '../utils/response.js';

export const dashboardController = {
  async summary(_req: Request, res: Response) {
    ok(res, await dashboardService.getSummary());
  }
};
