export const SOCKET_EVENTS = {
  JOIN_STREAM: 'stream:join',
  LEAVE_STREAM: 'stream:leave',
  SEND_MESSAGE: 'chat:send',

  CHAT_MESSAGE: 'chat:message',
  VIEWER_COUNT: 'stream:viewers',
  STREAM_ONLINE: 'stream:online',
  STREAM_OFFLINE: 'stream:offline',
} as const;
