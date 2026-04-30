import type { Request, Response } from 'express';
import { videoService } from '../services/video.service.js';
import { ok } from '../utils/response.js';
import { videoUpdateSchema } from './schemas.js';

export const videoController = {
  async list(req: Request, res: Response) {
    ok(res, await videoService.list({ areaId: req.query.areaId?.toString() }));
  },
  async get(req: Request, res: Response) {
    ok(res, await videoService.get(String(req.params.id)));
  },
  async update(req: Request, res: Response) {
    ok(res, await videoService.update(String(req.params.id), videoUpdateSchema.parse(req.body)));
  }
};
