import { StreamCard } from './StreamCard';
import type { Stream } from '@streaming/shared';

interface Props {
  streams: Stream[];
  emptyMessage?: string;
}

export function StreamGrid({ streams, emptyMessage = 'No live streams right now.' }: Props) {
  if (streams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stream-muted">
        <span className="text-5xl mb-4">📡</span>
        <p className="text-lg">{emptyMessage}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {streams.map((stream) => (
        <StreamCard key={stream.id} stream={stream} />
      ))}
    </div>
  );
}
