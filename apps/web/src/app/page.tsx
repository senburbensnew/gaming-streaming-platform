import { StreamGrid } from '@/components/stream/StreamGrid';
import type { Stream } from '@streaming/shared';
import Link from 'next/link';

async function getLiveStreams(): Promise<Stream[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/streams?limit=20`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.streams ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const streams = await getLiveStreams();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-stream-text">Live Channels</h1>
        <Link href="/browse" className="text-sm text-twitch-purple hover:underline">
          Browse all →
        </Link>
      </div>
      <StreamGrid streams={streams} emptyMessage="No streams live right now. Be the first to go live!" />
    </div>
  );
}
