import type { Request, Response } from 'express';
import { deviceService } from '../services/device.service.js';
import { ok } from '../utils/response.js';
import { deviceCreateSchema, deviceUpdateSchema } from './schemas.js';

export const deviceController = {
  async list(req: Request, res: Response) {
    ok(res, await deviceService.list({
      areaId: req.query.areaId?.toString(),
      type: req.query.type?.toString(),
      status: req.query.status?.toString()
    }));
  },
  async get(req: Request, res: Response) {
    ok(res, await deviceService.get(String(req.params.id)));
  },
  async create(req: Request, res: Response) {
    ok(res, await deviceService.create(deviceCreateSchema.parse(req.body)));
  },
  async update(req: Request, res: Response) {
    ok(res, await deviceService.update(String(req.params.id), deviceUpdateSchema.parse(req.body)));
  },
  async remove(req: Request, res: Response) {
    ok(res, await deviceService.remove(String(req.params.id)));
  }
};
