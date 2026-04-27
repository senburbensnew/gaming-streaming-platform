import Image from 'next/image';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug: string;
  coverUrl: string | null;
  liveCount: number;
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.categories ?? [];
  } catch {
    return [];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-6">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {categories.map((cat) => (
          <Link key={cat.id} href={`/categories/${cat.slug}`} className="group block">
            <div className="relative aspect-[3/4] bg-stream-surface2 rounded overflow-hidden mb-2">
              {cat.coverUrl ? (
                <Image
                  src={cat.coverUrl}
                  alt={cat.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🎮</div>
              )}
            </div>
            <p className="text-sm font-semibold text-stream-text group-hover:text-twitch-purple transition-colors truncate">
              {cat.name}
            </p>
            <p className="text-xs text-stream-muted">{cat.liveCount} live</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
