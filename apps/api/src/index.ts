import 'dotenv/config';
import http from 'http';
import { createApp } from './app';
import { initSocketServer } from './socket/socket.server';
import { env } from './config/env';

async function main() {
  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  httpServer.listen(env.PORT, () => {
    console.log(`API running at http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
