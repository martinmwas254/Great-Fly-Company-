// components/AdminForm.tsx
"use client";

import { useState } from 'react';
import { Save, X, Trash2 } from 'lucide-react';
import type { Product, Category } from "@/types";
import { deleteProduct } from "@/lib/database";

type ProductFormData = Omit<Product, "id" | "rating" | "reviews"> & { originalPrice?: number };
type CategoryFormData = Omit<Category, "id" | "count">;

interface AdminFormProps {
  type: 'product' | 'category';
  onSubmit: (data: ProductFormData | CategoryFormData) => void;
  onCancel?: () => void;
}

export default function AdminForm({ type, onSubmit, onCancel }: AdminFormProps) {
  const [formData, setFormData] = useState(
    type === 'product' 
      ? {
          name: '',
          category: '',
          price: '',
          originalPrice: '',
          image: '',
          description: '',
          bestseller: false
        }
      : {
          name: '',
          slug: '',
          image: '',
          description: ''
        }
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditMode = type === 'product' && 'id' in formData && typeof ((formData as unknown as Product).id) !== 'undefined';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (type === 'product') {
      const productData = {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      };
      onSubmit(productData as ProductFormData);
    } else {
      onSubmit(formData as CategoryFormData);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleDelete = async () => {
    if (!isEditMode) return;
    setIsDeleting(true);
    // Use a type guard to safely extract the id from formData if it exists
    const id = ((formData as unknown) as Product)?.id;
    if (!id) {
      setIsDeleting(false);
      alert('Product ID is missing.');
      return;
    }
    const result = await deleteProduct(id);
    setIsDeleting(false);
    if (result.success && onCancel) {
      onCancel(); // Close form after delete
    } else if (!result.success) {
      alert('Failed to delete product: ' + result.error);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">
          Add New {type === 'product' ? 'Product' : 'Category'}
        </h3>
        {onCancel && (
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        {type === 'product' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                required
              >
                <option value="">Select Category</option>
                <option value="dry-flies">Dry Flies</option>
                <option value="wet-flies">Wet Flies</option>
                <option value="nymph-flies">Nymph Flies</option>
                <option value="streamers-flies">Streamers</option>
                <option value="saltwater-flies">Saltwater</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Original Price ($) - Optional
                </label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleInputChange}
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="bestseller"
                checked={formData.bestseller}
                onChange={handleInputChange}
                className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Mark as Bestseller
              </label>
            </div>
          </>
        )}

        {type === 'category' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Slug (URL-friendly name)
            </label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleInputChange}
              placeholder="e.g., dry-flies"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image URL
          </label>
          <input
            type="url"
            name="image"
            value={formData.image}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Save className="h-5 w-5" />
            <span>Save {type === 'product' ? 'Product' : 'Category'}</span>
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          {/* Show Delete button only in edit mode for products */}
          {isEditMode && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-6 py-3 border border-red-300 text-red-700 rounded-xl font-semibold hover:bg-red-50 transition-colors flex items-center space-x-2"
            >
              <Trash2 className="h-5 w-5" />
              <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}