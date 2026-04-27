import { notFound } from 'next/navigation';
import { StreamGrid } from '@/components/stream/StreamGrid';
import Image from 'next/image';

async function getCategoryData(slug: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/${slug}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const data = await getCategoryData(params.slug);
  if (!data) notFound();

  const { category, streams } = data;

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        {category.coverUrl && (
          <div className="relative w-16 h-20 rounded overflow-hidden flex-shrink-0">
            <Image src={category.coverUrl} alt={category.name} fill className="object-cover" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{category.name}</h1>
          <p className="text-stream-muted text-sm">{data.total} live streams</p>
        </div>
      </div>
      <StreamGrid streams={streams} emptyMessage={`No live streams for ${category.name} right now.`} />
    </div>
  );
}
