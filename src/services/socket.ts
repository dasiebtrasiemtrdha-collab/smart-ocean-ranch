import { io } from 'socket.io-client';

const defaultSocketUrl = import.meta.env.PROD
  ? 'https://smart-ocean-ranch-api.onrender.com'
  : 'http://localhost:3001';

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? defaultSocketUrl;

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 800,
  reconnectionDelayMax: 5000
});
