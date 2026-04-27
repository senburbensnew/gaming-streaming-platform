'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { Avatar } from '@/components/ui/Avatar';
import api from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { SOCKET_EVENTS } from '@streaming/shared';

interface FollowedChannel {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  stream: { id: string; isLive: boolean; title: string; viewerCount: number } | null;
}

export function Sidebar() {
  const { user } = useAuthStore();
  const [follows, setFollows] = useState<FollowedChannel[]>([]);
  const socket = useSocket();

  useEffect(() => {
    if (!user) return;
    api.get('/api/follows/me').then((res) => setFollows(res.data.follows)).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    socket.on(SOCKET_EVENTS.STREAM_ONLINE, ({ userId }: { userId: string }) => {
      setFollows((prev) =>
        prev.map((f) => (f.id === userId && f.stream ? { ...f, stream: { ...f.stream, isLive: true } } : f)),
      );
    });
    socket.on(SOCKET_EVENTS.STREAM_OFFLINE, ({ userId }: { userId: string }) => {
      setFollows((prev) =>
        prev.map((f) => (f.id === userId && f.stream ? { ...f, stream: { ...f.stream, isLive: false } } : f)),
      );
    });
    return () => {
      socket.off(SOCKET_EVENTS.STREAM_ONLINE);
      socket.off(SOCKET_EVENTS.STREAM_OFFLINE);
    };
  }, [socket]);

  const liveFollows = follows.filter((f) => f.stream?.isLive);
  const offlineFollows = follows.filter((f) => !f.stream?.isLive);

  return (
    <aside className="w-60 flex-shrink-0 hidden lg:flex flex-col bg-stream-surface border-r border-stream-border h-full overflow-y-auto">
      {user && (
        <>
          {liveFollows.length > 0 && (
            <div className="p-3">
              <p className="text-xs font-semibold text-stream-muted uppercase tracking-wider mb-2">Live Channels</p>
              {liveFollows.map((f) => (
                <Link key={f.id} href={`/${f.username}`} className="flex items-center gap-2 p-2 rounded hover:bg-stream-surface2 transition-colors group">
                  <div className="relative">
                    <Avatar src={f.avatarUrl} username={f.username} size={32} />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-stream-surface" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-stream-text truncate">{f.displayName || f.username}</p>
                    <p className="text-xs text-stream-muted truncate">{f.stream?.viewerCount.toLocaleString()} viewers</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {offlineFollows.length > 0 && (
            <div className="p-3 border-t border-stream-border">
              <p className="text-xs font-semibold text-stream-muted uppercase tracking-wider mb-2">Offline</p>
              {offlineFollows.slice(0, 5).map((f) => (
                <Link key={f.id} href={`/${f.username}`} className="flex items-center gap-2 p-2 rounded hover:bg-stream-surface2 transition-colors opacity-60 hover:opacity-100">
                  <Avatar src={f.avatarUrl} username={f.username} size={32} />
                  <p className="text-sm text-stream-text truncate">{f.displayName || f.username}</p>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
