import type { Request, Response } from 'express';
import { analysisService } from '../services/analysis.service.js';
import { ok } from '../utils/response.js';
import { analysisReportSchema } from './schemas.js';

export const analysisController = {
  async latest(req: Request, res: Response) {
    ok(res, await analysisService.latest(req.query.areaId?.toString()));
  },
  async history(req: Request, res: Response) {
    ok(res, await analysisService.history(req.query.areaId?.toString(), Number(req.query.days ?? 30)));
  },
  async report(req: Request, res: Response) {
    ok(res, await analysisService.report(analysisReportSchema.parse(req.body)));
  }
};
