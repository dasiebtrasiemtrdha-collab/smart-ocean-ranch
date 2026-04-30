import { Router } from 'express';
import { waterQualityController } from '../controllers/waterQuality.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const waterQualityRoutes = Router();

waterQualityRoutes.get('/latest', asyncHandler(waterQualityController.latest));
waterQualityRoutes.get('/history', asyncHandler(waterQualityController.history));
waterQualityRoutes.post('/report', asyncHandler(waterQualityController.report));
