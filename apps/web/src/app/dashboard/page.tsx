'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useViewerCount } from '@/hooks/useViewerCount';
import api from '@/lib/api';

interface StreamData {
  id: string;
  title: string;
  isLive: boolean;
  viewerCount: number;
  startedAt: string | null;
  category: { id: string; name: string; slug: string } | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

function StreamKeySection() {
  const [streamKey, setStreamKey] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    api.get('/api/users/me/stream-key').then((res) => setStreamKey(res.data.streamKey)).catch(() => {});
  }, []);

  async function copy() {
    await navigator.clipboard.writeText(streamKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function regenerate() {
    if (!confirm('Regenerate stream key? Your current OBS config will stop working.')) return;
    setRegenerating(true);
    try {
      const res = await api.post('/api/users/me/regenerate-key');
      setStreamKey(res.data.streamKey);
      setRevealed(false);
    } catch (err) {
      console.error(err);
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <div className="bg-stream-surface rounded-lg p-5 border border-stream-border">
      <h2 className="text-base font-semibold mb-1">Stream Key</h2>
      <p className="text-sm text-stream-muted mb-4">
        Use this key in OBS: <span className="text-stream-text font-mono">rtmp://localhost/live</span>
      </p>
      <div className="flex gap-2 items-center">
        <input
          type={revealed ? 'text' : 'password'}
          value={streamKey}
          readOnly
          className="flex-1 bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm font-mono text-stream-text focus:outline-none"
        />
        <Button variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
          {revealed ? 'Hide' : 'Show'}
        </Button>
        <Button variant="ghost" size="sm" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </Button>
      </div>
      <div className="mt-3">
        <Button variant="danger" size="sm" onClick={regenerate} disabled={regenerating}>
          {regenerating ? 'Regenerating...' : 'Regenerate Key'}
        </Button>
      </div>
    </div>
  );
}

function StreamSettings({ stream, categories }: { stream: StreamData; categories: Category[] }) {
  const [title, setTitle] = useState(stream.title);
  const [categoryId, setCategoryId] = useState(stream.category?.id ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/api/streams/me', { title, categoryId: categoryId || null });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="bg-stream-surface rounded-lg p-5 border border-stream-border space-y-4">
      <h2 className="text-base font-semibold">Stream Settings</h2>

      <div>
        <label className="block text-sm font-medium text-stream-text mb-1">Stream Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          className="w-full bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text focus:outline-none focus:border-twitch-purple transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stream-text mb-1">Category</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text focus:outline-none focus:border-twitch-purple transition-colors"
        >
          <option value="">No category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={saving}>
        {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}

function LiveStats({ streamId, viewerCount, startedAt }: { streamId: string; viewerCount: number; startedAt: string | null }) {
  const liveCount = useViewerCount(streamId, viewerCount);
  const [uptime, setUptime] = useState('');

  useEffect(() => {
    if (!startedAt) return;
    const update = () => {
      const diff = Date.now() - new Date(startedAt).getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setUptime(`${h > 0 ? `${h}h ` : ''}${m}m ${s}s`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [startedAt]);

  return (
    <div className="bg-stream-surface rounded-lg p-5 border border-stream-border">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-base font-semibold">Live Stats</h2>
        <Badge variant="live">LIVE</Badge>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-2xl font-bold text-stream-text">{liveCount.toLocaleString()}</p>
          <p className="text-sm text-stream-muted">Viewers</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-stream-text">{uptime || '—'}</p>
          <p className="text-sm text-stream-muted">Uptime</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [stream, setStream] = useState<StreamData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    Promise.all([
      api.get(`/api/streams/${user.username}`).then((r) => setStream(r.data)),
      api.get('/api/categories').then((r) => setCategories(r.data.categories)),
    ]).catch(console.error);
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold">Creator Dashboard</h1>
        {stream?.isLive && <Badge variant="live">LIVE</Badge>}
      </div>

      <StreamKeySection />

      {stream?.isLive && stream.id && (
        <LiveStats streamId={stream.id} viewerCount={stream.viewerCount} startedAt={stream.startedAt} />
      )}

      {stream && <StreamSettings stream={stream} categories={categories} />}

      <div className="bg-stream-surface rounded-lg p-5 border border-stream-border">
        <h2 className="text-base font-semibold mb-3">How to go live</h2>
        <ol className="space-y-2 text-sm text-stream-muted list-decimal list-inside">
          <li>Download and install <span className="text-stream-text">OBS Studio</span></li>
          <li>Go to Settings → Stream → Service: Custom</li>
          <li>Server: <span className="font-mono text-stream-text">rtmp://localhost/live</span></li>
          <li>Stream Key: copy from above</li>
          <li>Click &quot;Start Streaming&quot; in OBS</li>
          <li>
            Visit{' '}
            <a href={`/${user.username}`} className="text-twitch-purple hover:underline">
              your channel
            </a>{' '}
            to see the live stream
          </li>
        </ol>
      </div>
    </div>
  );
}
