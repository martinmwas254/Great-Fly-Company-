import { supabase, supabaseConfigured } from './supabase';
import type { Category, Product } from '@/lib/types';

function requireSupabase() {
    if (!supabaseConfigured || !supabase) {
        console.warn('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
        return null;
    }

    return supabase;
}

// Categories
export async function getCategories(): Promise<Category[]> {
    const client = requireSupabase()
    if (!client) return []

    const { data, error } = await client
        .from('categories')
        .select('*')
        .order('name')

    if (error) {
        console.error('Error fetching categories:', error)
        return []
    }

    return data || []
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
    const client = requireSupabase()
    if (!client) return null

    const { data, error } = await client
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .single()

        if (error) {
            console.error('Error fetching category by slug:', error)
            return null
        }

    return data
    // return data || null  - // If no category found, return null
}

// Products
export async function getProducts(): Promise<Product[]> {
    const client = requireSupabase()
    if (!client) return []

    const { data, error } = await client
        .from('products')
        .select('*')
        .order('created_at', { ascending: false})

    if (error) {
        console.error('Error fetching products:', error)
        return []
    }

    return data || [] // If no products found, return empty array
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
    const client = requireSupabase()
    if (!client) return []

    const { data, error } = await client
        .from('products')
        .select('*')
        .eq('category', categorySlug)
        .order('name')
    
    if (error) {
        console.error(' Error fetching products by category:', error)
        return []
    }

    return data || [] // If no products found, return empty array
}

export async function getFeaturedProducts(): Promise<Product[]>{
    const client = requireSupabase()
    if (!client) return []

    const { data, error } = await client
        .from('products')
        .select('*')
        .eq('bestseller', true)
        .order('created_at', { ascending: false })
        .limit(6)

    if (error) {
        console.error('Error fetching featured products:', error)
        return []
    }

    return data || [] // If no featured products found, return empty array
}

export async function searchProducts(searchTerm: string): Promise<Product[]> {
    const client = requireSupabase()
    if (!client) return []

    const { data, error } = await client
        .from('products')
        .select('*')
        .or(`name.ilike.%${searchTerm}%, description.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%`)

    if (error) {
        console.error('Error searching products:', error)
        return []
    }

    return data || []
}

// Admin functions (for adding/updating data)
export async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>){
    const client = requireSupabase()
    if (!client) return { success: false, error: 'Supabase is not configured' }

    const { data, error } = await client
        .from('products')
        .insert([product])
        .select()

    if (error) {
        console.error('Error adding product:', error)
        return {success: false, error: error.message}
    }

    return { success: true, data }
}

export async function updateProduct(id: number, updates: Partial<Product>) {
    const client = requireSupabase()
    if (!client) return { success: false, error: 'Supabase is not configured' }

    const { data, error } = await client
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()

    if (error) {
        console.error('Error updating product:', error)
        return { success: false, error: error.message }
    }

    return { success: true, data }
}

export async function deleteProduct(id: number) {
    const client = requireSupabase()
    if (!client) return { success: false, error: 'Supabase is not configured' }

    const { error } = await client
        .from('products')
        .delete()
        .eq('id', id)

    if (error) {
        console.error('Error deleting product:', error)
        return { success: false, error: error.message }
    }

    return { success: true }
}

// ------------------------------ TEST

// Test connection
export async function testConnection(): Promise<boolean> {
  try {
    const client = requireSupabase()
    if (!client) return false

    const { error } = await client
      .from('categories')
      .select('count')
      .limit(1)

    return !error
  } catch (error) {
    console.error('Connection test failed:', error)
    return false
  }
}
