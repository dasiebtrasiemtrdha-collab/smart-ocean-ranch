import type { Request, Response } from 'express';
import { areaService } from '../services/area.service.js';
import { ok } from '../utils/response.js';
import { areaCreateSchema, areaUpdateSchema } from './schemas.js';

export const areaController = {
  async list(_req: Request, res: Response) {
    ok(res, await areaService.list());
  },
  async get(req: Request, res: Response) {
    ok(res, await areaService.get(String(req.params.id)));
  },
  async create(req: Request, res: Response) {
    ok(res, await areaService.create(areaCreateSchema.parse(req.body)));
  },
  async update(req: Request, res: Response) {
    ok(res, await areaService.update(String(req.params.id), areaUpdateSchema.parse(req.body)));
  },
  async remove(req: Request, res: Response) {
    ok(res, await areaService.remove(String(req.params.id)));
  }
};
