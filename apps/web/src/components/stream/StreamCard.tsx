import Link from 'next/link';
import Image from 'next/image';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { Stream } from '@streaming/shared';

interface Props {
  stream: Stream;
}

export function StreamCard({ stream }: Props) {
  return (
    <Link href={`/${stream.user.username}`} className="group block">
      <div className="relative bg-stream-surface2 rounded overflow-hidden aspect-video">
        {stream.thumbnailUrl ? (
          <Image src={stream.thumbnailUrl} alt={stream.title} fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-stream-surface2 to-stream-border flex items-center justify-center">
            <span className="text-stream-muted text-4xl">🎮</span>
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge variant="live">LIVE</Badge>
          <Badge variant="viewers">{stream.viewerCount.toLocaleString()} viewers</Badge>
        </div>
      </div>
      <div className="flex gap-2 mt-2">
        <div className="flex-shrink-0 mt-0.5">
          <Avatar src={stream.user.avatarUrl} username={stream.user.username} size={36} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-stream-text truncate group-hover:text-twitch-purple transition-colors">
            {stream.title}
          </p>
          <p className="text-sm text-stream-muted truncate">{stream.user.displayName || stream.user.username}</p>
          {stream.category && (
            <p className="text-xs text-stream-muted truncate mt-0.5">{stream.category.name}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
