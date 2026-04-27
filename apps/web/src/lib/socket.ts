import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      autoConnect: false,
      auth: (cb: (data: { token: string | null }) => void) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        cb({ token });
      },
    });
    socket.connect();
  }
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
