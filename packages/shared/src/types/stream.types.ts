import type { PublicUser } from './user.types';

export interface Category {
  id: string;
  name: string;
  slug: string;
  coverUrl: string | null;
}

export interface Stream {
  id: string;
  userId: string;
  title: string;
  isLive: boolean;
  thumbnailUrl: string | null;
  viewerCount: number;
  startedAt: string | null;
  category: Category | null;
  user: PublicUser;
}
