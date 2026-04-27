export interface ChatMessagePayload {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  message: string;
  color: string;
  timestamp: number;
}

export interface ViewerCountPayload {
  streamId: string;
  count: number;
}

export interface JoinRoomPayload {
  streamId: string;
}

export interface SendMessagePayload {
  streamId: string;
  message: string;
}
