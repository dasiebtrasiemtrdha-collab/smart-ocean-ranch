import { Router } from 'express';
import { analysisController } from '../controllers/analysis.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analysisRoutes = Router();

analysisRoutes.get('/latest', asyncHandler(analysisController.latest));
analysisRoutes.get('/history', asyncHandler(analysisController.history));
analysisRoutes.post('/report', asyncHandler(analysisController.report));
