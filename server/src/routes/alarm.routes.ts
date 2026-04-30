import { Router } from 'express';
import { alarmController } from '../controllers/alarm.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const alarmRoutes = Router();

alarmRoutes.get('/', asyncHandler(alarmController.list));
alarmRoutes.get('/:id', asyncHandler(alarmController.get));
alarmRoutes.post('/', asyncHandler(alarmController.create));
alarmRoutes.patch('/:id', asyncHandler(alarmController.update));
alarmRoutes.patch('/:id/handle', asyncHandler(alarmController.handle));
alarmRoutes.delete('/:id', asyncHandler(alarmController.remove));
