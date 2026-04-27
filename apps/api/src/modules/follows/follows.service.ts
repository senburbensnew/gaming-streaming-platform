import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error.middleware';

export async function follow(followerId: string, targetUsername: string) {
  const target = await prisma.user.findUnique({ where: { username: targetUsername } });
  if (!target) throw new AppError(404, 'User not found');
  if (target.id === followerId) throw new AppError(400, 'Cannot follow yourself');

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId: target.id } },
    update: {},
    create: { followerId, followingId: target.id },
  });
  return { following: true };
}

export async function unfollow(followerId: string, targetUsername: string) {
  const target = await prisma.user.findUnique({ where: { username: targetUsername } });
  if (!target) throw new AppError(404, 'User not found');

  await prisma.follow.deleteMany({
    where: { followerId, followingId: target.id },
  });
  return { following: false };
}

export async function getMyFollows(userId: string) {
  const follows = await prisma.follow.findMany({
    where: { followerId: userId },
    include: {
      following: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          stream: { select: { id: true, isLive: true, title: true, viewerCount: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return follows.map((f) => f.following);
}

export async function getFollowStatus(followerId: string, targetUsername: string) {
  const target = await prisma.user.findUnique({ where: { username: targetUsername } });
  if (!target) throw new AppError(404, 'User not found');

  const follow = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId: target.id } },
  });
  return { following: !!follow };
}
