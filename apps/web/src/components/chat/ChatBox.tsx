'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@/hooks/useChat';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';

interface Props {
  streamId: string;
}

export function ChatBox({ streamId }: Props) {
  const { messages, sendMessage } = useChat(streamId);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (atBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setUnread(0);
    } else {
      setUnread((n) => n + 1);
    }
  }, [messages, atBottom]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const isAt = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
    setAtBottom(isAt);
    if (isAt) setUnread(0);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setAtBottom(true);
    setUnread(0);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 border-b border-stream-border">
        <h3 className="text-sm font-semibold text-stream-text">Stream Chat</h3>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto chat-scroll py-2"
      >
        {messages.length === 0 ? (
          <p className="text-stream-muted text-sm text-center py-8 px-4">
            Welcome to the chat! Be the first to say something.
          </p>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      {!atBottom && unread > 0 && (
        <button
          onClick={scrollToBottom}
          className="mx-3 mb-1 bg-twitch-purple hover:bg-twitch-purple-dark text-white text-xs font-semibold py-1.5 rounded transition-colors"
        >
          {unread} new message{unread !== 1 ? 's' : ''} — scroll to bottom
        </button>
      )}

      <ChatInput onSend={sendMessage} />
    </div>
  );
}
