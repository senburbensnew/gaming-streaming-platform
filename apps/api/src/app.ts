import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import authRouter from './modules/auth/auth.router';
import usersRouter from './modules/users/users.router';
import streamsRouter from './modules/streams/streams.router';
import categoriesRouter from './modules/categories/categories.router';
import followsRouter from './modules/follows/follows.router';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/streams', streamsRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/follows', followsRouter);

  app.use(errorMiddleware);

  return app;
}
