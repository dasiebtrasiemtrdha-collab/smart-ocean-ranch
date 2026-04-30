import { Router } from 'express';
import { areaController } from '../controllers/area.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const areaRoutes = Router();

areaRoutes.get('/', asyncHandler(areaController.list));
areaRoutes.get('/:id', asyncHandler(areaController.get));
areaRoutes.post('/', asyncHandler(areaController.create));
areaRoutes.patch('/:id', asyncHandler(areaController.update));
areaRoutes.delete('/:id', asyncHandler(areaController.remove));
