import { Star, ShoppingCart, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useCart } from '@/contexts/CartContext';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  bestseller?: boolean;
  in_stock?: boolean;
  description?: string; // Contains sizes e.g., "2, 4, 6, 8, 1/0, 2/0, 3/0, 4/0, 5/0"
}

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  isInCart?: boolean;
  onToggleWishlist: (productId: number) => void;
  onViewProduct?: (productId: number) => void;
  onAddToCart?: (id: number) => void;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const { addItem, isInCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [showSizes, setShowSizes] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const itemInCart = isInCart(product.id);
  const isOutOfStock = product.in_stock === false;
  
  // Parse available sizes from description
  const availableSizes = product.description 
    ? product.description.split(',').map(size => size.trim())
    : [];
  
  const hasSizes = availableSizes.length > 0;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSizes(false);
      }
    };

    if (showSizes) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSizes]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (hasSizes && !selectedSize) {
      setShowSizes(true);
      return;
    }
    
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize || undefined,
    });
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setShowSizes(false);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 group ${isOutOfStock ? 'opacity-75' : ''} ${showSizes ? 'overflow-visible' : 'overflow-hidden'} relative`}>
      <div className="relative">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-40 sm:h-48 object-cover transition-transform duration-300 ${
            isOutOfStock ? 'grayscale' : 'group-hover:scale-105'
          }`}
        />
        
        {/* Stock status overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
              Out of Stock
            </span>
          </div>
        )}
        
        <div className="absolute top-3 left-3 flex gap-1">
          {product.bestseller && !isOutOfStock && (
            <span className="bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
              Bestseller
            </span>
          )}
          {product.originalPrice && !isOutOfStock && (
            <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
              Sale
            </span>
          )}
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-emerald-600 font-medium">{product.category}</span>
          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 text-yellow-400 fill-current" />
            <span className="text-xs text-gray-600">{product.rating}</span>
          </div>
        </div>
        
        <h3 className={`text-base sm:text-lg font-bold mb-2 ${isOutOfStock ? 'text-gray-500' : 'text-gray-900'} line-clamp-2`}>
          {product.name}
        </h3>
        
        {/* Size Selection */}
        {hasSizes && !isOutOfStock && (
          <div className="mb-3 relative" ref={dropdownRef}>
            <div className="relative">
              <button
                onClick={() => setShowSizes(!showSizes)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm border border-gray-300 rounded-lg hover:border-emerald-500 transition-colors"
              >
                <span className={selectedSize ? 'text-gray-900' : 'text-gray-500'}>
                  {selectedSize ? `Size: ${selectedSize}` : 'Select Size'}
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${showSizes ? 'rotate-180' : ''}`} />
              </button>
              
              {showSizes && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-32 overflow-y-auto">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeSelect(size)}
                      className="w-full px-3 py-2 text-sm text-left hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`text-lg sm:text-xl font-bold ${isOutOfStock ? 'text-gray-500' : 'text-gray-900'}`}>
              ${product.price}
            </span>
            {product.originalPrice && !isOutOfStock && (
              <span className="text-sm text-gray-500 line-through">${product.originalPrice}</span>
            )}
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-1 ${
              isOutOfStock
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : itemInCart
                ? 'bg-gray-200 text-gray-700'
                : hasSizes && !selectedSize
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-lg'
            }`}
          >
            <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">
              {isOutOfStock ? 'Out of Stock' : itemInCart ? 'Added' : hasSizes && !selectedSize ? 'Select Size' : 'Add to Cart'}
            </span>
            <span className="sm:hidden">
              {isOutOfStock ? 'Out' : itemInCart ? '✓' : hasSizes && !selectedSize ? 'Size' : 'Add'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}