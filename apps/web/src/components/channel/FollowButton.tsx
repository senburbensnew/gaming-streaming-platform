'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

interface Props {
  username: string;
}

export function FollowButton({ username }: Props) {
  const { user } = useAuthStore();
  const router = useRouter();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get(`/api/follows/${username}/status`)
      .then((res) => setFollowing(res.data.following))
      .catch(() => {});
  }, [user, username]);

  async function toggle() {
    if (!user) {
      router.push('/login');
      return;
    }
    setLoading(true);
    try {
      if (following) {
        await api.delete(`/api/follows/${username}`);
        setFollowing(false);
      } else {
        await api.post(`/api/follows/${username}`);
        setFollowing(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={toggle}
      disabled={loading || user?.username === username}
      variant={following ? 'ghost' : 'primary'}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
