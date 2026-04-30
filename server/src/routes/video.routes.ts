import { Router } from 'express';
import { videoController } from '../controllers/video.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const videoRoutes = Router();

videoRoutes.get('/', asyncHandler(videoController.list));
videoRoutes.get('/:id', asyncHandler(videoController.get));
videoRoutes.patch('/:id', asyncHandler(videoController.update));
