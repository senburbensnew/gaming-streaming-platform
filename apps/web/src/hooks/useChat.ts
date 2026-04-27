'use client';

import { useEffect, useCallback, useState } from 'react';
import { SOCKET_EVENTS } from '@streaming/shared';
import type { ChatMessagePayload } from '@streaming/shared';
import { useSocket } from './useSocket';

export function useChat(streamId: string) {
  const socket = useSocket();
  const [messages, setMessages] = useState<ChatMessagePayload[]>([]);

  useEffect(() => {
    if (!socket || !streamId) return;

    socket.emit(SOCKET_EVENTS.JOIN_STREAM, { streamId });

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, (msg: ChatMessagePayload) => {
      setMessages((prev) => [...prev.slice(-199), msg]);
    });

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_STREAM, { streamId });
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE);
    };
  }, [socket, streamId]);

  const sendMessage = useCallback(
    (message: string) => {
      if (!socket || !streamId) return;
      socket.emit(SOCKET_EVENTS.SEND_MESSAGE, { streamId, message });
    },
    [socket, streamId],
  );

  return { messages, sendMessage };
}
