import type { ChatMessagePayload } from '@streaming/shared';

interface Props {
  message: ChatMessagePayload;
}

export function ChatMessage({ message }: Props) {
  return (
    <div className="px-4 py-1 hover:bg-stream-surface2 transition-colors text-sm leading-relaxed">
      <span className="font-semibold" style={{ color: message.color }}>
        {message.displayName || message.username}
      </span>
      <span className="text-stream-muted mx-1">:</span>
      <span className="text-stream-text break-words">{message.message}</span>
    </div>
  );
}
