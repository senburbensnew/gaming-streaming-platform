import type { Server, Socket } from 'socket.io';
import { SOCKET_EVENTS } from '@streaming/shared';
import { pubClient } from '../config/redis';
import { prisma } from '../config/prisma';


async function getViewerCount(streamId: string): Promise<number> {
  const val = await pubClient.hget('viewer_counts', streamId);
  return parseInt(val ?? '0', 10);
}

async function changeViewerCount(streamId: string, delta: number): Promise<number> {
  const count = await pubClient.hincrby('viewer_counts', streamId, delta);
  return Math.max(0, count);
}

// Persist counts to Postgres every 30 seconds to avoid write storms
setInterval(async () => {
  try {
    const counts = await pubClient.hgetall('viewer_counts');
    if (!counts) return;
    for (const [streamId, countStr] of Object.entries(counts)) {
      const count = parseInt(countStr, 10);
      if (!isNaN(count)) {
        await prisma.stream.updateMany({
          where: { id: streamId },
          data: { viewerCount: Math.max(0, count) },
        });
      }
    }
  } catch (err) {
    console.error('Viewer count sync error:', err);
  }
}, 30_000);

export function registerViewerHandlers(io: Server, socket: Socket): void {
  const joinedRooms = new Set<string>();

  socket.on(SOCKET_EVENTS.JOIN_STREAM, async ({ streamId }: { streamId: string }) => {
    if (!streamId || joinedRooms.has(streamId)) return;
    joinedRooms.add(streamId);
    await socket.join(`stream:${streamId}`);
    const count = await changeViewerCount(streamId, 1);
    io.to(`stream:${streamId}`).emit(SOCKET_EVENTS.VIEWER_COUNT, { streamId, count });
  });

  socket.on(SOCKET_EVENTS.LEAVE_STREAM, async ({ streamId }: { streamId: string }) => {
    if (!streamId || !joinedRooms.has(streamId)) return;
    joinedRooms.delete(streamId);
    await socket.leave(`stream:${streamId}`);
    const count = await changeViewerCount(streamId, -1);
    io.to(`stream:${streamId}`).emit(SOCKET_EVENTS.VIEWER_COUNT, { streamId, count });
  });

  socket.on('disconnect', async () => {
    for (const streamId of joinedRooms) {
      const count = await changeViewerCount(streamId, -1);
      io.to(`stream:${streamId}`).emit(SOCKET_EVENTS.VIEWER_COUNT, { streamId, count });
    }
    joinedRooms.clear();
  });
}
