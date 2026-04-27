'use client';

import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { getSocket } from '@/lib/socket';

export function useSocket(): Socket {
  const [socket] = useState(() => {
    if (typeof window === 'undefined') return null as unknown as Socket;
    return getSocket();
  });
  return socket;
}
