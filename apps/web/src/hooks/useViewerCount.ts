'use client';

import { useEffect, useState } from 'react';
import { SOCKET_EVENTS } from '@streaming/shared';
import type { ViewerCountPayload } from '@streaming/shared';
import { useSocket } from './useSocket';

export function useViewerCount(streamId: string, initial: number = 0): number {
  const socket = useSocket();
  const [count, setCount] = useState(initial);

  useEffect(() => {
    if (!socket || !streamId) return;

    socket.on(SOCKET_EVENTS.VIEWER_COUNT, (payload: ViewerCountPayload) => {
      if (payload.streamId === streamId) {
        setCount(payload.count);
      }
    });

    return () => {
      socket.off(SOCKET_EVENTS.VIEWER_COUNT);
    };
  }, [socket, streamId]);

  return count;
}
