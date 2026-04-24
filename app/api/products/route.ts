// App Router

import { NextRequest, NextResponse } from "next/server";
import { getProducts, addProduct } from "@/lib/database";

export async function GET(){
  try {
    const products = await getProducts()
    return NextResponse.json(products)
  } catch (error) {
    console.error('Fetch error: ', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch products - route.ts' },
      { status: 500 }
    )
  }
}

export async function POST( request: NextRequest ) {
  try {
    const productData = await request.json()

    // validate required fields
    const requiredFields = ['name', 'category', 'price', 'description']
   
    for (const field of requiredFields){
      if (!productData[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}`},
          {status: 400}
        )
      }
    }

    const result = await addProduct(productData)

    if (!result.success){
      return NextResponse.json(
        {error: result.error},
        {status: 500}
      )
    }

    return NextResponse.json(result.data, {status:201})
   } catch (error) {
    console.error('Failed to create product: ', error)
    return NextResponse.json(
      {error: error instanceof Error ? error.message : 'Failed to create product'},
      {status: 500}
    )
   }
}