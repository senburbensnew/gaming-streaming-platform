import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error.middleware';

const streamInclude = {
  user: {
    select: { id: true, username: true, displayName: true, avatarUrl: true, chatColor: true },
  },
  category: true,
} as const;

function formatStream(stream: {
  id: string; userId: string; title: string; isLive: boolean; thumbnailUrl: string | null;
  viewerCount: number; startedAt: Date | null; createdAt: Date; updatedAt: Date;
  user: { id: string; username: string; displayName: string | null; avatarUrl: string | null; chatColor: string };
  category: { id: string; name: string; slug: string; coverUrl: string | null } | null;
}) {
  return {
    id: stream.id,
    userId: stream.userId,
    title: stream.title,
    isLive: stream.isLive,
    thumbnailUrl: stream.thumbnailUrl,
    viewerCount: stream.viewerCount,
    startedAt: stream.startedAt?.toISOString() ?? null,
    category: stream.category,
    user: stream.user,
  };
}

export async function getLiveStreams(page: number, limit: number, categoryId?: string) {
  const where = { isLive: true, ...(categoryId ? { categoryId } : {}) };
  const [streams, total] = await Promise.all([
    prisma.stream.findMany({
      where,
      include: streamInclude,
      orderBy: { viewerCount: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.stream.count({ where }),
  ]);
  return { streams: streams.map(formatStream), total, page, limit };
}

export async function getStreamByUsername(username: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new AppError(404, 'User not found');

  const stream = await prisma.stream.findUnique({
    where: { userId: user.id },
    include: streamInclude,
  });
  if (!stream) throw new AppError(404, 'Stream not found');
  return formatStream(stream);
}

export async function updateMyStream(userId: string, data: { title?: string; categoryId?: string | null }) {
  const stream = await prisma.stream.findUnique({ where: { userId } });
  if (!stream) throw new AppError(404, 'Stream not found');

  const updated = await prisma.stream.update({
    where: { userId },
    data,
    include: streamInclude,
  });
  return formatStream(updated);
}

export async function handlePublish(streamKey: string, secret: string, webhookSecret: string) {
  if (secret !== webhookSecret) throw new AppError(403, 'Forbidden');

  const user = await prisma.user.findUnique({ where: { streamKey } });
  if (!user) return { authorized: false };

  await prisma.stream.update({
    where: { userId: user.id },
    data: { isLive: true, startedAt: new Date(), viewerCount: 0 },
  });
  return { authorized: true, userId: user.id, streamId: user.id };
}

export async function handleUnpublish(streamKey: string, secret: string, webhookSecret: string) {
  if (secret !== webhookSecret) throw new AppError(403, 'Forbidden');

  const user = await prisma.user.findUnique({ where: { streamKey } });
  if (!user) return { ok: true };

  await prisma.stream.update({
    where: { userId: user.id },
    data: { isLive: false, viewerCount: 0, startedAt: null },
  });
  return { ok: true, userId: user.id };
}
