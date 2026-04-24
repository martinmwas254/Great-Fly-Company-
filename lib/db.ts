// lib/db.ts

import { Category, Product } from "../types";

// Mock database - replace with your actual database
export const categories: Category[] = [
  { id: 1, name: "Dry Flies", slug: "dry-flies", count: 156, image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop" },
  { id: 2, name: "Wet Flies", slug: "wet-flies", count: 120, image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=300&fit=crop" },
  { id: 3, name: "Salmon Flies", slug: "salmon-flies", count: 80, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop" },
  { id: 4, name: "BH Nymph Flies", slug: "bh-nymph-flies", count: 95, image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop" },
  { id: 5, name: "Nymph Flies", slug: "nymph-flies", count: 203, image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop" },
  { id: 6, name: "Pikes and Bass Flies", slug: "pikes-and-bass-flies", count: 60, image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=300&fit=crop" },
  { id: 7, name: "Saltwater Flies", slug: "saltwater-flies", count: 124, image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=300&fit=crop" },
  { id: 8, name: "Egg Flies", slug: "egg-flies", count: 45, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop" },
  { id: 9, name: "Streamers Flies", slug: "streamers-flies", count: 89, image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop" },
  { id: 10, name: "Custom Flies", slug: "custom-flies", count: 30, image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop" }
];

export const products: Product[] = [
  {
    id: 1,
    name: "Royal Wulff",
    category: "dry-flies",
    price: 2.95,
    originalPrice: 3.50,
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=300&fit=crop",
    rating: 4.8,
    reviews: 124,
    bestseller: true,
    description: "Classic dry fly pattern perfect for trout fishing in fast-moving water."
  },
  {
    id: 2,
    name: "Pheasant Tail Nymph",
    category: "nymph-flies",
    price: 2.25,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
    rating: 4.9,
    reviews: 89,
    bestseller: false,
    description: "Versatile nymph pattern that imitates various aquatic insects."
  },
  {
    id: 3,
    name: "Woolly Bugger",
    category: "streamers-flies",
    price: 3.75,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop",
    rating: 4.7,
    reviews: 156,
    bestseller: true,
    description: "All-purpose streamer that works in both still and moving water."
  },
  {
    id: 4,
    name: "Adams Parachute",
    category: "dry-flies",
    price: 2.85,
    originalPrice: 3.25,
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=300&fit=crop",
    rating: 4.6,
    reviews: 73,
    bestseller: false,
    description: "Excellent all-around dry fly with high visibility."
  },
  {
    id: 5,
    name: "Clouser Minnow",
    category: "saltwater-flies",
    price: 4.25,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
    rating: 4.8,
    reviews: 91,
    bestseller: true,
    description: "Proven saltwater pattern for stripers, redfish, and other game fish."
  },
  {
    id: 6,
    name: "Hare's Ear",
    category: "nymph-flies",
    price: 2.50,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop",
    rating: 4.5,
    reviews: 67,
    bestseller: false,
    description: "Traditional nymph pattern with natural materials."
  }
];

// In a real app, these would be database queries
export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  return products.filter(product => product.category === categorySlug);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return categories.find(cat => cat.slug === slug);
}