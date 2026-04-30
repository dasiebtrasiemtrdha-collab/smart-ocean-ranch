import type { Request, Response } from 'express';
import { weatherService } from '../services/weather.service.js';
import { ok } from '../utils/response.js';
import { weatherReportSchema } from './schemas.js';

export const weatherController = {
  async latest(_req: Request, res: Response) {
    ok(res, await weatherService.latest());
  },
  async history(req: Request, res: Response) {
    ok(res, await weatherService.history(Number(req.query.hours ?? 24)));
  },
  async report(req: Request, res: Response) {
    ok(res, await weatherService.report(weatherReportSchema.parse(req.body)));
  }
};
