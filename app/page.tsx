"use client";

import { useState, useRef, useEffect } from "react";
import { Star, ShoppingCart, Search, Filter, Award, Phone, Mail, Wallet } from "lucide-react";
import { Truck, Shield, Clock } from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { getCategories, getProducts, searchProducts } from "@/lib/database";
import type { Category, Product } from "@/lib/types";

// Sample fly data
const testimonials = [
  {
    name: "Mike Johnson",
    location: "Colorado",
    text: "Best quality flies I have ever used. The Royal Wulff pattern landed me a 20-inch brown trout last weekend.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face"
  },
  {
    name: "Sarah Chen",
    location: "Montana",
    text: "Fast shipping and incredible attention to detail. These flies are tied perfectly every time.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=60&h=60&fit=crop&crop=face"
  },
  {
    name: "David Rodriguez",
    location: "Wyoming",
    text: "I have been ordering from Great Fly Company for 3 years. Consistent quality and great customer service.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face"
  }
];

export default function FlyFishingLanding() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { state } = useCart();
  const shopRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const faqsRef = useRef<HTMLDivElement>(null); // Add this with your other refs


  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts()
        ]);
        setCategories(categoriesData);
        setProducts(productsData);
        setFilteredProducts(productsData);
      } catch (err) {
        console.error("Failed to load data: ", err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    async function filterProducts() {
      if (searchTerm.trim()) {
        const searchResults = await searchProducts(searchTerm);
        const filtered = category === "All"
          ? searchResults
          : searchResults.filter(product => product.category === category);
        setFilteredProducts(filtered);
      } else {
        const filtered = category === "All"
          ? products
          : products.filter(product => product.category === category);
        setFilteredProducts(filtered);
      }
    }
    filterProducts();
  }, [searchTerm, category, products]);

  const scrollToShop = () => {
    shopRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToCategories = () => {
    categoriesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToFAQs = () => {
  faqsRef.current?.scrollIntoView({ behavior: "smooth" });
};

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading flies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
{/* Header */}
<header className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-[95%] max-w-7xl rounded-3xl shadow-xl bg-gradient-to-br from-white/20 to-emerald-100/10 backdrop-blur-2xl border border-white/20 ring-1 ring-emerald-100/30">
  <div className="px-6 py-3 flex justify-between items-center">
    
    <div className="flex items-center space-x-3">
      <img
        src="/asset/GFC1.jpeg"
        alt="Logo"
        className="w-10 h-10 rounded-xl border border-none shadow-md"
      />
      {/* <h1 className="text-lg font-bold text-emerald-700 tracking-wide">
        Great Fly Company
      </h1> */}
    </div>

    <nav className="hidden md:flex space-x-4">
      {[
        { href: "#shop", label: "Shop" },
        { href: "#categories", label: "Categories" },
        // { href: "#about", label: "About" },
        { href: "#faqs", label: "FAQs" },
      ].map(({ href, label }) => {
        if (label === "FAQs") {
          return (
            <button
              key={label}
              type="button"
              onClick={scrollToFAQs}
              className="relative inline-flex items-center px-5 py-2 font-medium rounded-full bg-white/10 text-emerald-700 shadow-inner hover:shadow-md hover:ring-1 hover:ring-emerald-300 transition-all backdrop-blur-md hover:text-emerald-900"
            >
              {label}
            </button>
          );
        }
        return (
          <a
            key={label}
            href={href}
            className="relative inline-flex items-center px-5 py-2 font-medium rounded-full bg-white/10 text-emerald-700 shadow-inner hover:shadow-lg hover:ring-1 hover:ring-emerald-300 transition-all backdrop-blur-md hover:text-emerald-900"
          >
            {label}
          </a>
        );
      })}
    </nav>

    <div className="flex items-center space-x-3">
      <Link
        href="/cart"
        className="relative flex items-center bg-white/10 hover:bg-emerald-100/20 px-3 py-1.5 rounded-full transition-all text-emerald-700 hover:text-emerald-900 shadow-inner backdrop-blur-md"
      >
        <ShoppingCart className="h-5 w-5" />
        <span className="ml-2 text-sm font-semibold">Cart</span>
        {state.items.length > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">
            {state.items.length}
          </span>
        )}
      </Link>
      {/* Admin Link */}
      <a
        href="/admin"
        aria-label="Admin"
        className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-700 hover:bg-emerald-600 transition-colors"
        title="Admin"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-3.314 3.134-6 7-6s7 2.686 7 6" />
        </svg>
      </a>
    </div>
  </div>
</header>


      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center px-4 py-2 bg-emerald-100 text-emerald-800 rounded-2xl text-sm font-medium mb-6">
                <Award className="h-4 w-4 mr-2" />
                Premium Fish Flies
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Great Fly Company
                <span className="text-emerald-600 block">Expert-Tied Flies</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Discover our collection of premium fishing flies, hand-tied by master craftsmen with over 30 years of experience. From dry flies to streamers, we have everything you need for your next fishing adventure.
              </p>
              {/* Contact Info - Hero Section */}
              <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                  <span className="flex items-center gap-2 text-gray-700 font-medium">
                    <Phone className="h-5 w-5 text-emerald-600" />
                    <a href="tel:+254 112 254 907" className="text-emerald-700 hover:underline">+254 112 254 907</a>
                  </span>
                  <span className="flex items-center gap-2 text-gray-700 font-medium">
                    <Mail className="h-5 w-5 text-emerald-600" />
                    <a href="mailto:owinovictor843@gmail.com" className="text-emerald-700 hover:underline">owinovictor843@gmail.com</a>
                  </span>
                </div>
                {/* Location Info */}
                <div className="flex items-center gap-2 mt-2 text-gray-700 font-medium">
                  <svg className="h-5 w-5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c-4.418 0-8-5.373-8-10a8 8 0 1116 0c0 4.627-3.582 10-8 10z" />
                    <circle cx="12" cy="11" r="3" />
                  </svg>
                  <a
                    href="https://g.co/kgs/BTzp6SV"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:underline"
                  >
                    Google Business Profile Nrb, KE
                  </a>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  onClick={scrollToShop}
                >
                  Shop Now
                </button>
                <button
                  className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-2xl font-semibold text-lg hover:border-emerald-600 hover:text-emerald-600 transition-all duration-200"
                  onClick={scrollToCategories}
                >
                  View Category Catalog
                </button>
              </div>
            </div>
            <div className="relative">
                <div className="relative z-10">
                <img 
                  src="/asset/GFC1.jpeg" 
                  alt="Premium fishing flies" 
                  className="rounded-3xl shadow-2xl"
                />
                </div>
            </div>
            <div className="inline-flex items-center px-4 py-2 bg-red-100 text-emerald-900 rounded-2xl text-md font-medium mb-6 w-fit">
              <Wallet className="h-6 w-6 mr-2" />
              Please note that all prices are based on a quantity of one dozen (12 flies)
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section id="shop" className="py-12 bg-gray-50" ref={shopRef}>
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex flex-col sm:flex-row gap-6 mb-12">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search flies or categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>
      <div className="sm:w-64">
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full pl-12 pr-10 py-4 rounded-2xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors appearance-none bg-white"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  </div>
</section>

      {/* Featured Products */}
      <section className="pb-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-xl">No flies found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {filteredProducts
                .slice() // copy array to avoid mutating state
                .sort(() => Math.random() - 0.5) // shuffle
                .slice(0, 8) // pick 8 items for better grid layout
                .map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={false}
                    onToggleWishlist={() => {}}
                  />
                ))}
            </div>
          )}
        </div>
      </section>     

      {/* Categories */}
      <section
        id="categories"
        className="py-20 bg-white"
        ref={categoriesRef}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-xl text-gray-600">Find the perfect fly for every fishing situation</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {categories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} />
            ))}
          </div>
        </div>
      </section>



      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
        <div className="text-center">
          <div className="bg-yellow-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Truck className="h-8 w-8 text-yellow-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Free Shipping</h3>
          <p className="text-gray-600">Free shipping on orders over $800</p>
        </div>
        <div className="text-center">
          <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-blue-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Quality Guarantee</h3>
          <p className="text-gray-600">30-day money back guarantee</p>
        </div>
        <div className="text-center">
          <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Clock className="h-8 w-8 text-purple-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Fast Delivery</h3>
          <p className="text-gray-600">2-3 business days shipping</p>
        </div>
        <div className="text-center">
          <div className="bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Award className="h-8 w-8 text-orange-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Expert Crafted</h3>
          <p className="text-gray-600">Hand-tied by master fly tyers</p>
        </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
            <p className="text-lg text-gray-600">Trusted by thousands of anglers worldwide</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-3xl p-8">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 text-md leading-relaxed">
                  {testimonial.text}
                </p>
                {/* <div className="flex items-center">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    width={48}
                    height={48}
                    className="rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600">{testimonial.location}</p>
                  </div>
                </div> */}
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* FAQs Section */}
    <section id="faqs" className="py-20 bg-white" ref={faqsRef}>
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center mb-16">
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
      <p className="text-lg text-gray-600">Find answers to common questions about our products and services</p>
    </div>
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">1. What&apos;s the minimum order quantity?</h3>
        <p className="text-gray-700">
          The minimum order we accept is 50 dozen flies. This ensures we maintain consistency and quality in every batch.
        </p>
      </div>
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">2. How long does it take to process an order?</h3>
        <p className="text-gray-700">
          Since all our fishing flies are hand tied with precision, production typically takes a few weeks. For orders under 500 dozen, we aim to have them ready within 2 weeks. Larger orders, especially those over 800 dozen, may require additional time to complete.
        </p>
      </div>
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">3. Which shipping couriers do you use?</h3>
        <p className="text-gray-700">
          We ship internationally to customers all over the world, with a focus on countries such as USA, Australia, China, Japan, France, Denmark, Canada, Iceland, Germany, Singapore, New Zealand, the UK, and Belgium. Shipping is handled by reliable carriers including DHL, Aramex, and UPS, based on your preference and location.
        </p>
      </div>
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">4. How can I track my order?</h3>
        <p className="text-gray-700">
          Once your order ships, you&apos;ll receive an email notification or message containing a tracking number. Please allow up to 12 hours for tracking details to become active. If your order hasn&apos;t arrived within 7 days of receiving your shipping confirmation, reach out to us at owinovictor843@gmail.com or message us at greatflycompany with your name, and we&apos;ll assist you right away.
        </p>
      </div>
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">5. Do you offer custom fishing flies?</h3>
        <p className="text-gray-700">
          Yes we absolutely do! Simply send us your preferred fly pattern, a sample, or a photo, and our team will craft them to your exact specifications.
        </p>
      </div>
    </div>
  </div>
</section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center space-x-2 mb-6">
            <span className="text-xl font-bold">Great Fly Company</span>
          </div>
          <p className="text-gray-400 mb-6">
            Crafting premium fishing flies for passionate anglers since 1990.
          </p>
            {/* Contact Info - Footer */}
            <div className="mb-8">
          <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 text-gray-300">
            
            <a href="tel:+254 112 254 907" className="text-emerald-400 hover:text-white font-medium transition-colors">+254 112 254 907</a>
          </div>
          <div className="flex items-center gap-3 text-gray-300">
            
            <a href="mailto:owinovictor843@gmail.com" className="text-emerald-400 hover:text-white font-medium transition-colors">owinovictor843@gmail.com</a>
          </div>
          </div>
            </div>
            <div className="flex gap-6 mt-4">
          <a
          href="https://www.facebook.com/victors.flies"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          >
          <img
            src="/asset/Facebook_Logo_2023.png"
            alt="Facebook"
            className="w-9 h-9 hover:scale-110 transition-transform"
          />
          </a>
          <a
          href="https://www.linkedin.com/in/great-fly-company-1a8a482a0?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          >
          <img
            src="/asset/LinkedIn_icon.svg"
            alt="LinkedIn"
            className="w-9 h-9 hover:scale-110 transition-transform"
          />
          </a>
          <a
          href="https://www.instagram.com/greatflycompany?igsh=MTZhNHh5NHQyM3BseQ=="
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          >
          <img
            src="/asset/Instagram_logo_2016.svg"
            alt="Instagram"
            className="w-9 h-9 hover:scale-110 transition-transform"
          />
          </a>
            </div>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-6">Newsletter</h4>
          <p className="text-gray-400 mb-4">Get updates on new flies and fishing tips</p>
          <div className="flex">
            <input 
          type="email" 
          placeholder="Enter your email"
          className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-l-xl focus:outline-none focus:border-emerald-500"
            />
            <button className="bg-emerald-600 px-6 py-2 rounded-r-xl hover:bg-emerald-700 transition-colors">
          Subscribe
            </button>
          </div>
        </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
        <p>&copy; 2025 Great Fly Company. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Floating Instagram Chat Icon */}
      <a
        href="https://instagram.com/greatflycompany"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on Instagram"
        className="fixed z-50 bottom-6 right-6 bg-gradient-to-tr from-pink-200 via-red-200 to-yellow-500 rounded-full shadow-lg p-3 hover:scale-110 transition-transform"
        style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.18)" }}
      >
        <img
          src="/asset/Instagram_logo_2016.svg"
          alt="Instagram Chat"
          className="w-8 h-8"
        />
      </a>

    </div>
  );
}