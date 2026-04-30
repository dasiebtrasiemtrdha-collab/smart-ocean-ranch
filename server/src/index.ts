import 'dotenv/config';
import http from 'node:http';
import { createApp } from './app.js';
import { initSocket } from './socket.js';
import { startSimulators } from './simulators/index.js';

const port = Number(process.env.PORT ?? 3001);
const app = createApp();
const server = http.createServer(app);

initSocket(server);

server.listen(port, () => {
  console.log(`Smart ocean ranch API listening on http://localhost:${port}`);
  if (process.env.SIMULATORS_ENABLED !== 'false') {
    startSimulators();
  }
});
