import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { FollowButton } from '@/components/channel/FollowButton';
import Link from 'next/link';

const StreamPlayer = dynamic(
  () => import('@/components/stream/StreamPlayer').then((m) => m.StreamPlayer),
  { ssr: false },
);
const ChatBox = dynamic(
  () => import('@/components/chat/ChatBox').then((m) => m.ChatBox),
  { ssr: false },
);

async function getChannel(username: string) {
  try {
    const [userRes, streamRes] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${username}`, { next: { revalidate: 0 } }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/streams/${username}`, { next: { revalidate: 0 } }),
    ]);
    if (!userRes.ok) return null;
    const user = await userRes.json();
    const stream = streamRes.ok ? await streamRes.json() : null;
    return { user, stream };
  } catch {
    return null;
  }
}

async function getUserStreamKey(username: string): Promise<string | null> {
  const user = await getChannel(username);
  return user?.user?.streamKey ?? null;
}

export default async function ChannelPage({ params }: { params: { username: string } }) {
  const data = await getChannel(params.username);
  if (!data) notFound();

  const { user, stream } = data;
  const isLive = stream?.isLive ?? false;

  return (
    <div className="flex h-full min-h-0">
      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Player */}
        <StreamPlayer streamKey={user.streamKey} isLive={isLive} />

        {/* Channel info bar */}
        <div className="px-4 py-3 bg-stream-surface border-b border-stream-border">
          <div className="flex items-start gap-3">
            <Avatar src={user.avatarUrl} username={user.username} size={48} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold text-stream-text truncate">
                  {user.displayName || user.username}
                </h1>
                {isLive && <Badge variant="live">LIVE</Badge>}
                {isLive && stream && (
                  <Badge variant="viewers">{stream.viewerCount?.toLocaleString() ?? 0} viewers</Badge>
                )}
              </div>
              {stream?.title && (
                <p className="text-sm text-stream-muted truncate">{stream.title}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                {stream?.category && (
                  <Link
                    href={`/categories/${stream.category.slug}`}
                    className="text-xs text-twitch-purple hover:underline"
                  >
                    {stream.category.name}
                  </Link>
                )}
              </div>
            </div>
            <div className="flex-shrink-0">
              <FollowButton username={user.username} />
            </div>
          </div>
          {user.bio && (
            <p className="text-sm text-stream-muted mt-2">{user.bio}</p>
          )}
        </div>
      </div>

      {/* Chat panel */}
      {stream && (
        <div className="w-[340px] flex-shrink-0 border-l border-stream-border flex flex-col hidden md:flex bg-stream-surface">
          <ChatBox streamId={stream.id} />
        </div>
      )}
    </div>
  );
}
