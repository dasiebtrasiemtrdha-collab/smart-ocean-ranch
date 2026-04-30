import cors from 'cors';
import express from 'express';
import { alarmRoutes } from './routes/alarm.routes.js';
import { analysisRoutes } from './routes/analysis.routes.js';
import { areaRoutes } from './routes/area.routes.js';
import { dashboardRoutes } from './routes/dashboard.routes.js';
import { deviceRoutes } from './routes/device.routes.js';
import { patrolRoutes } from './routes/patrol.routes.js';
import { videoRoutes } from './routes/video.routes.js';
import { waterQualityRoutes } from './routes/waterQuality.routes.js';
import { weatherRoutes } from './routes/weather.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { requestLogger } from './middleware/requestLogger.js';
import { getAllowedOrigins, isAllowedOrigin } from './utils/cors.js';

export function createApp() {
  const app = express();

  app.use(cors({
    origin: (origin, callback) => {
      callback(null, isAllowedOrigin(origin));
    },
    credentials: true
  }));
  app.use(express.json({ limit: '2mb' }));
  app.use(requestLogger);

  app.get('/api/health', (_req, res) => {
    res.json({ code: 0, message: 'success', data: { status: 'ok', time: new Date().toISOString(), allowedOrigins: getAllowedOrigins() } });
  });
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/areas', areaRoutes);
  app.use('/api/devices', deviceRoutes);
  app.use('/api/water-quality', waterQualityRoutes);
  app.use('/api/alarms', alarmRoutes);
  app.use('/api/videos', videoRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/analysis', analysisRoutes);
  app.use('/api/patrol-tasks', patrolRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
