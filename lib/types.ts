export interface Category {
    id: number
    name: string
    slug: string
    count: number
    image: string
    created_at? : string
    updated_at? : string
}

export interface Product {
    id: number
    name: string
    category: string
    price: number
    original_price?: number
    image: string
    rating: number
    reviews: number
    bestseller: boolean
    description: string
    in_stock: boolean
    created_at? : string
    updated_at? : string
}

// Database response types
export interface DatabaseResponse<T> {
  data: T | null
  error: string | null
}

// API response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}