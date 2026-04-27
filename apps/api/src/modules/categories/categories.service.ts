import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error.middleware';

export async function getAllCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { streams: { where: { isLive: true } } } },
    },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    coverUrl: c.coverUrl,
    liveCount: c._count.streams,
  }));
}

export async function getCategoryBySlug(slug: string, page: number, limit: number) {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) throw new AppError(404, 'Category not found');

  const [streams, total] = await Promise.all([
    prisma.stream.findMany({
      where: { categoryId: category.id, isLive: true },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatarUrl: true, chatColor: true } },
        category: true,
      },
      orderBy: { viewerCount: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.stream.count({ where: { categoryId: category.id, isLive: true } }),
  ]);

  return {
    category: { id: category.id, name: category.name, slug: category.slug, coverUrl: category.coverUrl },
    streams: streams.map((s) => ({
      id: s.id,
      userId: s.userId,
      title: s.title,
      isLive: s.isLive,
      viewerCount: s.viewerCount,
      thumbnailUrl: s.thumbnailUrl,
      startedAt: s.startedAt?.toISOString() ?? null,
      user: s.user,
      category: s.category,
    })),
    total,
    page,
    limit,
  };
}
