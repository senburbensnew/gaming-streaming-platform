import type { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { SOCKET_EVENTS } from '@streaming/shared';
import type { ChatMessagePayload } from '@streaming/shared';
import { env } from '../config/env';

interface AuthPayload {
  sub: string;
  username: string;
}

interface SocketUser {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  chatColor: string;
}

const rateLimitMap = new Map<string, number>();

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim();
}

async function resolveUser(token: string | undefined): Promise<SocketUser | null> {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    const { prisma } = await import('../config/prisma');
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, username: true, displayName: true, avatarUrl: true, chatColor: true },
    });
    return user;
  } catch {
    return null;
  }
}

export function registerChatHandlers(io: Server, socket: Socket): void {
  const token = socket.handshake.auth?.token as string | undefined;

  let socketUser: SocketUser | null = null;
  resolveUser(token).then((u) => { socketUser = u; });

  socket.on(SOCKET_EVENTS.SEND_MESSAGE, async ({ streamId, message }: { streamId: string; message: string }) => {
    if (!socketUser) return;
    if (!streamId || typeof message !== 'string') return;

    const now = Date.now();
    const lastMsg = rateLimitMap.get(socket.id) ?? 0;
    if (now - lastMsg < 300) return;
    rateLimitMap.set(socket.id, now);

    const clean = stripHtml(message).slice(0, 500);
    if (!clean) return;

    const payload: ChatMessagePayload = {
      id: uuidv4(),
      username: socketUser.username,
      displayName: socketUser.displayName,
      avatarUrl: socketUser.avatarUrl,
      message: clean,
      color: socketUser.chatColor,
      timestamp: now,
    };

    io.to(`stream:${streamId}`).emit(SOCKET_EVENTS.CHAT_MESSAGE, payload);
  });

  socket.on('disconnect', () => {
    rateLimitMap.delete(socket.id);
  });
}
