import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { getAllowedOrigins } from './utils/cors.js';

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    socket.emit('server:ready', { connectedAt: new Date().toISOString() });
  });

  return io;
}

export function emitEvent<T>(event: string, data: T) {
  io?.emit(event, data);
}

export async function emitDashboardUpdate() {
  const { dashboardService } = await import('./services/dashboard.service.js');
  emitEvent('dashboard:update', await dashboardService.getSummary());
}
