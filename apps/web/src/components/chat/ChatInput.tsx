'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface Props {
  onSend: (message: string) => void;
}

export function ChatInput({ onSend }: Props) {
  const { user } = useAuthStore();
  const [value, setValue] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue('');
  }

  if (!user) {
    return (
      <div className="p-4 border-t border-stream-border text-center">
        <p className="text-stream-muted text-sm mb-2">
          <Link href="/login" className="text-twitch-purple hover:underline">Log in</Link>
          {' '}to chat
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-3 border-t border-stream-border">
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Send a message"
          maxLength={500}
          className="flex-1 bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text placeholder:text-stream-muted focus:outline-none focus:border-twitch-purple transition-colors"
        />
        <Button type="submit" size="sm" disabled={!value.trim()}>
          Chat
        </Button>
      </div>
    </form>
  );
}
