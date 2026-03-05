import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const catsRes = await fetch('/api/categories');
        const cats = await catsRes.json();
        
        const section = searchParams.get('section');
        
        if (slug === 'all') {
          // Handle "All Products" or specific sections like discounts
          let url = '/api/products';
          if (section) {
            url += `?section=${section}`;
          }
          const prodRes = await fetch(url);
          const prods = await prodRes.json();
          setProducts(prods);
          
          // Set a virtual category for display
          let categoryName = 'All Products';
          if (section === 'discount_20') categoryName = '20% Discount Offers';
          else if (section === 'discount_10') categoryName = '10% Discount Offers';
          else if (section === 'discount_5') categoryName = '5% Discount Offers';
          
          setCategory({
            id: 0,
            name: categoryName,
            slug: 'all',
            image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=400&h=400&auto=format&fit=crop',
            description: 'Browse our collection'
          });
        } else {
          const currentCat = cats.find((c: Category) => c.slug === slug);
          setCategory(currentCat);

          if (currentCat) {
            const prodRes = await fetch(`/api/products?category_id=${currentCat.id}`);
            const prods = await prodRes.json();
            setProducts(prods);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, searchParams]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.id - a.id; // newest
  });

  if (loading) return <div className="flex justify-center items-center h-96">Loading...</div>;
  if (!category) return <div className="text-center py-20">Category not found</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Category Header */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border mb-8 flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
          <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-slate-800 mb-2">{category.name}</h1>
          <p className="text-slate-500">Showing {products.length} products in {category.name}</p>
        </div>
      </div>

      {/* Filters & Sorting */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 bg-white border px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
            <Filter size={18} /> Filters
          </button>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <SlidersHorizontal size={18} /> Sort by:
            <select 
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {sortedProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border">
          <p className="text-slate-500">No products found in this category.</p>
        </div>
      )}
    </div>
  );
}
