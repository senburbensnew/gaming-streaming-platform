'use client';

import { useEffect, useState } from 'react';
import { StreamGrid } from '@/components/stream/StreamGrid';
import type { Stream } from '@streaming/shared';
import api from '@/lib/api';

interface Category {
  id: string;
  name: string;
  slug: string;
  liveCount: number;
}

export default function BrowsePage() {
  const [streams, setStreams] = useState<Stream[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/categories').then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = selectedCategory ? `?categoryId=${selectedCategory}` : '';
    api
      .get(`/api/streams${params}`)
      .then((res) => setStreams(res.data.streams))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Browse Live Streams</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedCategory(undefined)}
          className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
            !selectedCategory ? 'bg-twitch-purple text-white' : 'bg-stream-surface2 text-stream-muted hover:text-stream-text'
          }`}
        >
          All
        </button>
        {categories
          .filter((c) => c.liveCount > 0)
          .map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-twitch-purple text-white'
                  : 'bg-stream-surface2 text-stream-muted hover:text-stream-text'
              }`}
            >
              {cat.name} ({cat.liveCount})
            </button>
          ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-twitch-purple border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <StreamGrid streams={streams} />
      )}
    </div>
  );
}
