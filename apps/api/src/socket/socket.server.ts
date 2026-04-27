import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { pubClient, subClient } from '../config/redis';
import { env } from '../config/env';
import { registerChatHandlers } from './chat.handler';
import { registerViewerHandlers } from './viewer.handler';

let io: Server | null = null;

export function getSocketServer(): Server | null {
  return io;
}

export function initSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN,
      credentials: true,
    },
  });

  io.adapter(createAdapter(pubClient, subClient));

  io.on('connection', (socket) => {
    registerChatHandlers(io!, socket);
    registerViewerHandlers(io!, socket);
  });

  return io;
}
