import { Router } from 'express';
import { weatherController } from '../controllers/weather.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const weatherRoutes = Router();

weatherRoutes.get('/latest', asyncHandler(weatherController.latest));
weatherRoutes.get('/history', asyncHandler(weatherController.history));
weatherRoutes.post('/report', asyncHandler(weatherController.report));
