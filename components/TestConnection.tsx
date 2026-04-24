// components/TestConnection.tsx
'use client'

import { useState, useEffect } from 'react'
import { getCategories, getProducts, testConnection } from '@/lib/database'
import type { Category, Product } from '@/lib/types'

export default function TestConnection() {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'failed'>('testing')
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function runTests() {
      try {
        setLoading(true)
        setError(null)

        // Test connection
        const isConnected = await testConnection()
        setConnectionStatus(isConnected ? 'connected' : 'failed')

        if (isConnected) {
          // Fetch test data
          const [categoriesData, productsData] = await Promise.all([
            getCategories(),
            getProducts()
          ])

          setCategories(categoriesData)
          setProducts(productsData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        setConnectionStatus('failed')
      } finally {
        setLoading(false)
      }
    }

    runTests()
  }, [])

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Testing Supabase Connection...</h2>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Supabase Connection Test</h2>
      
      {/* Connection Status */}
      <div className="mb-6 p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-2">Connection Status</h3>
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          connectionStatus === 'connected' 
            ? 'bg-green-100 text-green-800' 
            : connectionStatus === 'failed'
            ? 'bg-red-100 text-red-800'
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {connectionStatus === 'connected' && '✅ Connected'}
          {connectionStatus === 'failed' && '❌ Failed'}
          {connectionStatus === 'testing' && '⏳ Testing...'}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error</h3>
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {connectionStatus === 'connected' && (
        <>
          {/* Categories */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Categories ({categories.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div key={category.id} className="p-4 border rounded-lg">
                  <h4 className="font-medium">{category.name}</h4>
                  <p className="text-sm text-gray-600">{category.slug}</p>
                  {/* {category.description && (
                    <p className="text-sm text-gray-500 mt-1">{category.description}</p>
                  )} */}
                </div>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Products ({products.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((product) => (
                <div key={product.id} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium">{product.name}</h4>
                    <span className="text-lg font-bold text-green-600">
                      ${product.price}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                  {product.description && (
                    <p className="text-sm text-gray-500">{product.description}</p>
                  )}
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      product.in_stock 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}