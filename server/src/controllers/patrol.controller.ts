import type { Request, Response } from 'express';
import { patrolService } from '../services/patrol.service.js';
import { ok } from '../utils/response.js';
import { patrolCreateSchema, patrolStatusSchema, patrolUpdateSchema } from './schemas.js';

export const patrolController = {
  async list(req: Request, res: Response) {
    ok(res, await patrolService.list({
      areaId: req.query.areaId?.toString(),
      status: req.query.status?.toString()
    }));
  },
  async get(req: Request, res: Response) {
    ok(res, await patrolService.get(String(req.params.id)));
  },
  async create(req: Request, res: Response) {
    ok(res, await patrolService.create(patrolCreateSchema.parse(req.body)));
  },
  async update(req: Request, res: Response) {
    ok(res, await patrolService.update(String(req.params.id), patrolUpdateSchema.parse(req.body)));
  },
  async updateStatus(req: Request, res: Response) {
    ok(res, await patrolService.updateStatus(String(req.params.id), patrolStatusSchema.parse(req.body).status));
  },
  async remove(req: Request, res: Response) {
    ok(res, await patrolService.remove(String(req.params.id)));
  }
};
