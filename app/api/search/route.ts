// app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { searchProducts } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    
    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      )
    }

    const results = await searchProducts(query)
    return NextResponse.json(results)
  } catch (error) {
    console.error('Search error: ', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Search failed' },
      { status: 500 }
    )
  }
} 