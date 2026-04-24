// app/api/categories/route.ts
import { NextResponse } from 'next/server'
import { getCategories } from '@/lib/database'

export async function GET() {
  try {
    const categories = await getCategories()
    return NextResponse.json(categories)
  } catch (error) {
    console.error('Category Fetch: ', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}