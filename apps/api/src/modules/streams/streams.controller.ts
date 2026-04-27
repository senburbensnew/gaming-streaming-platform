import type { Request, Response, NextFunction } from 'express';
import * as streamsService from './streams.service';
import { env } from '../../config/env';
import { getSocketServer } from '../../socket/socket.server';
import { SOCKET_EVENTS } from '@streaming/shared';

export async function getLiveStreams(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const categoryId = req.query.categoryId as string | undefined;
    const result = await streamsService.getLiveStreams(page, limit, categoryId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getStreamByUsername(req: Request, res: Response, next: NextFunction) {
  try {
    const stream = await streamsService.getStreamByUsername(req.params.username);
    res.json(stream);
  } catch (err) {
    next(err);
  }
}

export async function updateMyStream(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, categoryId } = req.body;
    const stream = await streamsService.updateMyStream(req.user!.sub, { title, categoryId });
    res.json(stream);
  } catch (err) {
    next(err);
  }
}

export async function webhookPublish(req: Request, res: Response, next: NextFunction) {
  try {
    const { streamKey, secret } = req.body;
    const result = await streamsService.handlePublish(streamKey, secret, env.WEBHOOK_SECRET);
    if (result.authorized && result.userId) {
      const io = getSocketServer();
      if (io) {
        io.to(`user:${result.userId}`).emit(SOCKET_EVENTS.STREAM_ONLINE, { userId: result.userId });
      }
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function webhookUnpublish(req: Request, res: Response, next: NextFunction) {
  try {
    const { streamKey, secret } = req.body;
    const result = await streamsService.handleUnpublish(streamKey, secret, env.WEBHOOK_SECRET);
    if (result.userId) {
      const io = getSocketServer();
      if (io) {
        io.to(`stream:${result.userId}`).emit(SOCKET_EVENTS.STREAM_OFFLINE, { userId: result.userId });
      }
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}
