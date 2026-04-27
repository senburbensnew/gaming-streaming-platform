import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error.middleware';

export async function getUserProfile(username: string) {
  const user = await prisma.user.findUnique({
    where: { username },
    include: { stream: { include: { category: true } } },
  });
  if (!user) throw new AppError(404, 'User not found');

  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    chatColor: user.chatColor,
    createdAt: user.createdAt.toISOString(),
    stream: user.stream
      ? {
          id: user.stream.id,
          title: user.stream.title,
          isLive: user.stream.isLive,
          viewerCount: user.stream.viewerCount,
          startedAt: user.stream.startedAt?.toISOString() ?? null,
          thumbnailUrl: user.stream.thumbnailUrl,
          category: user.stream.category,
        }
      : null,
  };
}

export async function updateMe(userId: string, data: { displayName?: string; bio?: string; avatarUrl?: string }) {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    chatColor: user.chatColor,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function getStreamKey(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, 'User not found');
  return { streamKey: user.streamKey };
}

export async function regenerateStreamKey(userId: string) {
  const { v4: uuidv4 } = await import('uuid');
  const streamKey = uuidv4().replace(/-/g, '');
  const user = await prisma.user.update({ where: { id: userId }, data: { streamKey } });
  return { streamKey: user.streamKey };
}
