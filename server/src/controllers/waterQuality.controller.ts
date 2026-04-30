import type { Request, Response } from 'express';
import { waterQualityService } from '../services/waterQuality.service.js';
import { ok } from '../utils/response.js';
import { waterReportSchema } from './schemas.js';

export const waterQualityController = {
  async latest(req: Request, res: Response) {
    ok(res, await waterQualityService.latest(req.query.areaId?.toString()));
  },
  async history(req: Request, res: Response) {
    ok(res, await waterQualityService.history(req.query.areaId?.toString() ?? 'all', Number(req.query.hours ?? 24)));
  },
  async report(req: Request, res: Response) {
    ok(res, await waterQualityService.report(waterReportSchema.parse(req.body)));
  }
};
