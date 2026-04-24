"use client";

import { useEffect, useState } from "react";
import { getCategories, getProducts, updateProduct, deleteProduct } from "@/lib/database";
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Category, Product } from "@/lib/types";
import { CheckCircle, XCircle, Search } from "lucide-react";
import type { User } from '@supabase/supabase-js';

export default function AdminProductAdd() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    original_price: "",
    description: "",
    image: "",
    bestseller: false,
    in_stock: true,
  });
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [message, setMessage] = useState<React.ReactNode>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]); // Store all products for search
  const [searchTerm, setSearchTerm] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});
  const [editLoading, setEditLoading] = useState(false);

  // Filter products based on search term
  useEffect(() => {
    if (searchTerm === "") {
      setProducts(allProducts);
    } else {
      const filtered = allProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setProducts(filtered);
    }
  }, [searchTerm, allProducts]);

  // Check authentication and admin status
  useEffect(() => {
    if (!supabase) return;

    checkUser();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      // eslint-disable-next-line
      (event, session) => {
        if (session?.user) {
          setUser(session.user);
          checkAdminStatus(session.user);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load categories when user is admin
  useEffect(() => {
    if (isAdmin) {
      getCategories().then(setCategories);
    }
  }, [isAdmin]);

  // Load products when admin
  useEffect(() => {
    if (isAdmin) {
      getProducts().then(products => {
        setAllProducts(products);
        setProducts(products);
      });
    }
  }, [isAdmin, message]); // reload on add/edit

  const checkUser = async () => {
    if (!supabase) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      checkAdminStatus(user);
    }
  };

  const checkAdminStatus = (user: User) => {
    const userRole = user?.user_metadata?.role;
    setIsAdmin(userRole === 'admin');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Supabase is not configured. Add your public URL and anon key to continue.</span>
        </>
      );
      return;
    }

    setLoginLoading(true);
    setMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginForm.email,
      password: loginForm.password,
    });

    if (error) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Login failed: {error.message}</span>
        </>
      );
    } else if (data.user) {
      const userRole = data.user.user_metadata?.role;
      if (userRole !== 'admin') {
        setMessage(
          <>
            <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
            <span>Access denied: Admin privileges required</span>
          </>
        );
        await supabase.auth.signOut();
      } else {
        setMessage(
          <>
            <CheckCircle className="text-green-500 w-5 h-5 inline mr-2" />
            <span>Admin login successful!</span>
          </>
        );
        setLoginForm({ email: "", password: "" });
      }
    }
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;

    await supabase.auth.signOut();
    setMessage(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setForm({ 
      ...form, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Supabase is not configured. Add your public URL and anon key to continue.</span>
        </>
      );
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('products')
        .insert({
          name: form.name,
          category: form.category,
          price: parseFloat(form.price),
          original_price: parseFloat(form.original_price) || parseFloat(form.price),
          description: form.description,
          image: form.image,
          bestseller: form.bestseller,
          in_stock: form.in_stock,
        });

      if (error) {
        throw error;
      }

      setMessage(
        <>
          <CheckCircle className="text-green-500 w-5 h-5 inline mr-2" />
          <span>Product added successfully!</span>
        </>
      );
      
      // Reset form
      setForm({ 
        name: "", 
        category: "", 
        price: "", 
        original_price: "",
        description: "", 
        image: "",
        bestseller: false,
        in_stock: true,
      });

      // Refresh products
      getProducts().then(products => {
        setAllProducts(products);
        setProducts(products);
      });

    } catch (error) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Error: {(error as Error).message || "Failed to add product"}</span>
        </>
      );
    }
    
    setLoading(false);
  };

  // Edit handlers
  const startEdit = (product: Product) => {
    setEditId(product.id);
    setEditForm({ ...product });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm({});
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setEditForm({
      ...editForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    setEditLoading(true);
    setMessage(null);
    try {
      const updates = {
        ...editForm,
        price: editForm.price ? parseFloat(String(editForm.price)) : undefined,
        original_price: editForm.original_price ? parseFloat(String(editForm.original_price)) : undefined,
      };
      const result = await updateProduct(editId, updates);
      if (!result.success) throw new Error(result.error);
      setMessage(
        <>
          <CheckCircle className="text-green-500 w-5 h-5 inline mr-2" />
          <span>Product updated!</span>
        </>
      );
      setEditId(null);
      setEditForm({});
      // Refresh products
      getProducts().then(products => {
        setAllProducts(products);
        setProducts(products);
      });
    } catch (error) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Error: {(error as Error).message || "Failed to update product"}</span>
        </>
      );
    }
    setEditLoading(false);
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setEditLoading(true);
    setMessage(null);
    try {
      const result = await deleteProduct(id);
      if (!result.success) throw new Error(result.error);
      setMessage(
        <>
          <CheckCircle className="text-green-500 w-5 h-5 inline mr-2" />
          <span>Product deleted!</span>
        </>
      );
      setEditId(null);
      setEditForm({});
      getProducts().then(products => {
        setAllProducts(products);
        setProducts(products);
      });
    } catch (error) {
      setMessage(
        <>
          <XCircle className="text-red-500 w-5 h-5 inline mr-2" />
          <span>Error: {(error as Error).message || "Failed to delete product"}</span>
        </>
      );
    }
    setEditLoading(false);
  };

  // Show login form if not authenticated or not admin
  if (!supabaseConfigured || !supabase) {
    return (
      <div className="min-h-screen bg-gray-50">
        <section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-16 pb-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Admin Setup Required
            </h1>
            <p className="text-lg text-gray-600 mb-4">
              Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to your environment before using the admin panel.
            </p>
            <p className="text-sm text-gray-500">
              The storefront will stay available, but admin features need a configured Supabase project.
            </p>
          </div>
        </section>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-16 pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
              <div className="flex-1 text-center lg:text-left">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                  Admin Access
                </h1>
                <p className="text-xl text-gray-600 max-w-lg">
                  Please login with admin credentials to access the admin panel.
                </p>
              </div>
              <div className="flex-shrink-0">
                <img
                  src="/asset/GFC1.jpeg"
                  alt="Great Fly Company"
                  className="rounded-3xl shadow-2xl w-80 h-56 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Login Form */}
        <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <form
            onSubmit={handleLogin}
            className="space-y-6 bg-white p-10 rounded-3xl shadow-2xl border border-emerald-100"
          >
            <div className="flex items-center mb-8 gap-4">
              <div className="bg-emerald-100 p-3 rounded-2xl shadow-lg">
                {/* <LogIn className="h-8 w-8 text-emerald-700" /> */}
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Admin Login</h2>
                <p className="text-gray-600">Enter your admin credentials.</p>
              </div>
            </div>
            
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Email</label>
              <input
                name="email"
                type="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                placeholder="admin@example.com"
              />
            </div>
            
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Password</label>
              <input
                name="password"
                type="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                placeholder="Password"
              />
            </div>
            
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-semibold text-lg hover:bg-emerald-700 transition-all shadow-lg hover:shadow-xl"
            >
              {loginLoading ? "Logging in..." : "Login"}
            </button>
            
            {message && (
              <div className="mt-4 text-center font-semibold rounded-xl py-3 bg-red-50 text-red-700 border border-red-200">
                {message}
              </div>
            )}
          </form>
        </main>
      </div>
    );
  }

  // Show admin panel if authenticated and admin
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="flex-1 text-center lg:text-left">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
                Admin Panel
              </h1>
              <p className="text-xl text-gray-600 max-w-lg">
                Add new premium fishing flies to your shop inventory.
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Logged in as: {user.email}
              </p>
            </div>
            <div className="flex-shrink-0 flex flex-col items-center gap-4">
              <img
                src="/asset/GFC1.jpeg"
                alt="Great Fly Company"
                className="rounded-3xl shadow-2xl w-80 h-56 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white p-10 rounded-3xl shadow-2xl border border-emerald-100"
        >
          <div className="flex items-center mb-8 gap-4">
            <div className="bg-emerald-100 p-3 rounded-2xl shadow-lg">
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-1">Add New Product</h2>
              <p className="text-gray-600">Fill out the form to add a new fly to your shop.</p>
            </div>
          </div>
          
          <div>
            <label className="block font-semibold mb-1 text-gray-700">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              placeholder="Product name"
            />
          </div>
          
          <div>
            <label className="block font-semibold mb-1 text-gray-700">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Price (USD)</label>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                placeholder="e.g. 2.99"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1 text-gray-700">Original Price (USD)</label>
              <input
                name="original_price"
                type="number"
                min="0"
                step="0.01"
                value={form.original_price}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                placeholder="e.g. 3.99"
              />
            </div>
          </div>
          
          <div>
            <label className="block font-semibold mb-1 text-gray-700">Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              placeholder="https://..."
            />
          </div>
          
            <div>
            <label className="block font-semibold mb-1 text-gray-700">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              placeholder="Describe the product"
              rows={3}
            />
            </div>
          
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="bestseller"
                checked={form.bestseller}
                onChange={handleChange}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <span className="text-gray-700 font-medium">Bestseller</span>
            </label>
            
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="in_stock"
                checked={form.in_stock}
                onChange={handleChange}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
              />
              <span className="text-gray-700 font-medium">In Stock</span>
            </label>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-semibold text-lg hover:bg-emerald-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add Product"}
          </button>
          
          {message && (
            <div className="mt-4 text-center font-semibold rounded-xl py-3 bg-emerald-50 text-emerald-700 border border-emerald-200">
              {message}
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-xl hover:bg-gray-700 transition-colors"
          >
            Logout
          </button>
        </form>
      </main>

      {/* Product List */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Product List Section */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 mt-12 p-8 hover:shadow-xl transition-all duration-300">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Product Management</h2>
            <p className="text-gray-600">Manage your fly fishing product inventory</p>
            
            {/* Search Bar */}
            <div className="mt-6 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search products by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <XCircle className="h-5 w-5 text-gray-400 hover:text-gray-500" />
                </button>
              )}
            </div>
          </div>
          
          {products.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-gray-50 rounded-2xl p-8 inline-block">
                {searchTerm ? (
                  <>
                    <p className="text-gray-500 text-lg">No products found matching &quot;{searchTerm}&quot;</p>
                    <button
                      onClick={() => setSearchTerm("")}
                      className="mt-2 text-emerald-600 hover:text-emerald-800 font-medium"
                    >
                      Clear search
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-gray-500 text-lg">No products found.</p>
                    <p className="text-gray-400 text-sm mt-2">Add your first product to get started</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-emerald-50 to-blue-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Product Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Stock Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {products.map((product) =>
                      editId === product.id ? (
                        <tr key={product.id} className="bg-gradient-to-r from-yellow-50 to-amber-50 hover:from-yellow-100 hover:to-amber-100 transition-all duration-200">
                          <td className="px-6 py-4">
                            <input
                              name="name"
                              value={editForm.name ?? ""}
                              onChange={handleEditChange}
                              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm"
                              placeholder="Product name"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <select
                              name="category"
                              value={editForm.category ?? ""}
                              onChange={handleEditChange}
                              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm bg-white"
                            >
                              <option value="">Select Category</option>
                              {categories.map((cat) => (
                                <option key={cat.slug} value={cat.slug}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <div className="relative">
                              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                              <input
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                value={editForm.price ?? ""}
                                onChange={handleEditChange}
                                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm"
                                placeholder="0.00"
                              />
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <label className="inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                name="in_stock"
                                checked={!!editForm.in_stock}
                                onChange={handleEditChange}
                                className="sr-only"
                              />
                              <div className={`relative w-12 h-6 rounded-full transition-all duration-200 ${
                                editForm.in_stock ? 'bg-emerald-500' : 'bg-gray-300'
                              }`}>
                                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                                  editForm.in_stock ? 'translate-x-6' : 'translate-x-0'
                                }`}></div>
                              </div>
                              <span className={`ml-3 text-sm font-medium ${
                                editForm.in_stock ? 'text-emerald-700' : 'text-gray-500'
                              }`}>
                                {editForm.in_stock ? "In Stock" : "Out of Stock"}
                              </span>
                            </label>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-3">
                              <button
                                onClick={handleEditSubmit}
                                disabled={editLoading}
                                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-semibold shadow-md hover:bg-emerald-700 hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {editLoading ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Saving...
                                  </>
                                ) : (
                                  "Save"
                                )}
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="inline-flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-semibold shadow-md hover:bg-gray-300 hover:shadow-lg transition-all duration-200"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(editId!)}
                                disabled={editLoading}
                                className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl font-semibold shadow-md hover:bg-red-700 hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {editLoading ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Deleting...
                                  </>
                                ) : (
                                  "Delete"
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        <tr key={product.id} className="hover:bg-gray-50 transition-all duration-200">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{product.name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-emerald-800">
                              {product.category}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-lg font-semibold text-gray-900">${product.price}</span>
                          </td>
                          <td className="px-6 py-4">
                            {product.in_stock ? (
                              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                In Stock
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                Out of Stock
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => startEdit(product)}
                              className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-semibold shadow-md hover:bg-emerald-700 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit
                            </button>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
