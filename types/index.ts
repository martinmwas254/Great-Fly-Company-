// types/index.ts
export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  bestseller: boolean;
  description?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  count: number;
  image: string;
  description?: string;
}