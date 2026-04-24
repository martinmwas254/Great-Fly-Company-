import { Product } from "@/types";

// Updated interface to include size
interface CartCardProps {
  product: Product;
  quantity: number;
  size?: string; // Add size prop
  onRemove: (productId: number) => void;
  onChangeQuantity: (productId: number, quantity: number) => void;
}

export default function CartCard({
  product,
  quantity,
  size, // Add size parameter
  onRemove,
  onChangeQuantity,
}: CartCardProps) {
  return (
    <div className="flex items-center gap-6 bg-white rounded-2xl shadow p-4 mb-4">
      <img
        src={product.image}
        alt={product.name}
        className="w-24 h-24 object-cover rounded-xl"
      />
      <div className="flex-1">
        <h3 className="text-lg font-bold">{product.name}</h3>
        <p className="text-gray-500">{product.category}</p>
        {/* Display size if available */}
        {size && (
          <p className="text-sm text-gray-600 font-medium">Size: {size}</p>
        )}
        <div className="flex items-center gap-2 mt-2">
          <button
            className="px-2 py-1 bg-gray-200 rounded"
            onClick={() => onChangeQuantity(product.id, Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
          >
            -
          </button>
          <span className="px-3">{quantity}</span>
          <button
            className="px-2 py-1 bg-gray-200 rounded"
            onClick={() => onChangeQuantity(product.id, quantity + 1)}
          >
            +
          </button>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-lg font-semibold">${(product.price * quantity).toFixed(2)}</span>
        <button
          className="mt-2 text-red-500 hover:underline text-sm"
          onClick={() => onRemove(product.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}