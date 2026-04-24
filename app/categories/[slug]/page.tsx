"use client";

import { use, useEffect, useState } from "react";
import { getCategoryBySlug, getProductsByCategory } from "@/lib/database";
import ProductCard from "@/components/ProductCard";
import { Category, Product } from "@/lib/types";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = use(params);

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);

  useEffect(() => {
    getCategoryBySlug(slug).then(setCategory);
    getProductsByCategory(slug).then(setProducts);
  }, [slug]);

  if (!category) return null; // or loading spinner

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-12 pb-16 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              {category.name}
            </h2>
            {/* Optionally add a subtitle here */}
          </div>
          <div className="flex-shrink-0">
            <img
              src="/asset/GFC1.jpeg"
              alt="Great Fly Company"
              className="rounded-3xl shadow-2xl w-48 h-32 object-cover object-center"
            />
          </div>
        </div>
      </section>
     {/* Products Grid */}
{products.length === 0 ? (
  <div className="text-center text-gray-500 text-xl py-24">
    No products found in this category.
  </div>
) : (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={false}
          onToggleWishlist={() => {}}
        />
      ))}
    </div>
  </div>
)}
    </div>
  );
}
