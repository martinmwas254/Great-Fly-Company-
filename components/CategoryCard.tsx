// components/CategoryCard.tsx
import Link from 'next/link';
import { Category } from '@/lib/types';

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group cursor-pointer block"
      prefetch={false}
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 shadow-lg border-emerald-100 group-hover:shadow-2xl transition-all duration-300 hover:scale-[1.03]">
        <div className="p-6 text-center">
          <h3 className="text-md font-md text-emerald-700 group-hover:text-emerald-900 transition-colors duration-300">
            {category.name}
          </h3>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-100/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-2xl" />
      </div>
    </Link>
  );
}