import type { Request, Response } from 'express';
import { alarmService } from '../services/alarm.service.js';
import { ok } from '../utils/response.js';
import { alarmCreateSchema, alarmHandleSchema, alarmUpdateSchema } from './schemas.js';

export const alarmController = {
  async list(req: Request, res: Response) {
    ok(res, await alarmService.list({
      level: req.query.level?.toString(),
      status: req.query.status?.toString(),
      areaId: req.query.areaId?.toString()
    }));
  },
  async get(req: Request, res: Response) {
    ok(res, await alarmService.get(String(req.params.id)));
  },
  async create(req: Request, res: Response) {
    ok(res, await alarmService.create(alarmCreateSchema.parse(req.body)));
  },
  async update(req: Request, res: Response) {
    ok(res, await alarmService.update(String(req.params.id), alarmUpdateSchema.parse(req.body)));
  },
  async handle(req: Request, res: Response) {
    const body = alarmHandleSchema.parse(req.body);
    ok(res, await alarmService.handle(String(req.params.id), body.handler, body.remark));
  },
  async remove(req: Request, res: Response) {
    ok(res, await alarmService.remove(String(req.params.id)));
  }
};
