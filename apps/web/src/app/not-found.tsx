import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-full py-20 px-4 text-center">
      <span className="text-7xl mb-6">📡</span>
      <h1 className="text-4xl font-bold text-stream-text mb-2">404</h1>
      <p className="text-stream-muted text-lg mb-8">This page doesn&apos;t exist or has gone offline.</p>
      <Link href="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
