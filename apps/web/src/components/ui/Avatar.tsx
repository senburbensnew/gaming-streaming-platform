import Image from 'next/image';

interface Props {
  src?: string | null;
  username: string;
  size?: number;
}

export function Avatar({ src, username, size = 36 }: Props) {
  const initials = username.slice(0, 2).toUpperCase();
  if (src) {
    return (
      <Image
        src={src}
        alt={username}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="rounded-full bg-twitch-purple flex items-center justify-center text-white font-bold text-xs select-none flex-shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}
