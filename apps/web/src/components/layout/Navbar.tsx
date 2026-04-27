'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const router = useRouter();

  async function handleLogout() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      await api.post('/api/auth/logout', { refreshToken }).catch(() => {});
    }
    clearAuth();
    router.push('/');
  }

  return (
    <header className="h-12 bg-stream-surface border-b border-stream-border flex items-center px-4 gap-4 fixed top-0 left-0 right-0 z-50">
      <Link href="/" className="font-bold text-twitch-purple text-lg tracking-tight flex-shrink-0">
        StreamHub
      </Link>

      <nav className="flex items-center gap-1 flex-1">
        <Link href="/browse" className="text-sm text-stream-muted hover:text-stream-text px-3 py-1 rounded hover:bg-stream-surface2 transition-colors">
          Browse
        </Link>
        <Link href="/categories" className="text-sm text-stream-muted hover:text-stream-text px-3 py-1 rounded hover:bg-stream-surface2 transition-colors">
          Categories
        </Link>
      </nav>

      <div className="flex items-center gap-2 flex-shrink-0">
        {user ? (
          <>
            <Link href="/dashboard" className="text-sm text-stream-muted hover:text-stream-text px-3 py-1 rounded hover:bg-stream-surface2 transition-colors">
              Dashboard
            </Link>
            <Link href={`/${user.username}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Avatar src={user.avatarUrl} username={user.username} size={28} />
              <span className="text-sm font-medium text-stream-text hidden sm:block">{user.displayName || user.username}</span>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Sign up</Button>
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
