import { Router } from 'express';
import { deviceController } from '../controllers/device.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const deviceRoutes = Router();

deviceRoutes.get('/', asyncHandler(deviceController.list));
deviceRoutes.get('/:id', asyncHandler(deviceController.get));
deviceRoutes.post('/', asyncHandler(deviceController.create));
deviceRoutes.patch('/:id', asyncHandler(deviceController.update));
deviceRoutes.delete('/:id', asyncHandler(deviceController.remove));
