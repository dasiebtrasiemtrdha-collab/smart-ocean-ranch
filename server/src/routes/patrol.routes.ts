import { Router } from 'express';
import { patrolController } from '../controllers/patrol.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const patrolRoutes = Router();

patrolRoutes.get('/', asyncHandler(patrolController.list));
patrolRoutes.get('/:id', asyncHandler(patrolController.get));
patrolRoutes.post('/', asyncHandler(patrolController.create));
patrolRoutes.patch('/:id', asyncHandler(patrolController.update));
patrolRoutes.patch('/:id/status', asyncHandler(patrolController.updateStatus));
patrolRoutes.delete('/:id', asyncHandler(patrolController.remove));
