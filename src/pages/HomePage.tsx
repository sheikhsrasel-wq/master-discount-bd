import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Zap, Star, TrendingUp, Award, ShoppingCart, Menu, ShieldCheck, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [sections, setSections] = useState<Record<string, Product[]>>({});
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catsRes, productsRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/products' + (searchParams.toString() ? `?${searchParams.toString()}` : ''))
        ]);
        const cats = await catsRes.json();
        const prods = await productsRes.json();
        
        setCategories(cats);
        
        setSearchResults(searchParams.get('search') ? prods : []);

        // Group products by section
        const grouped = prods.reduce((acc: any, p: Product) => {
          if (!acc[p.section]) acc[p.section] = [];
          acc[p.section].push(p);
          return acc;
        }, {});
        setSections(grouped);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [searchParams]);

  if (loading) return <div className="flex justify-center items-center h-96">Loading...</div>;

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      {!searchParams.get('search') && (
        <HeroSlider />
      )}

      {/* Search Results */}
      {searchParams.get('search') && (
        <section className="container mx-auto px-4 pt-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Zap className="text-emerald-600" /> Search Results for "{searchParams.get('search')}"
            </h3>
            <span className="text-slate-500">{searchResults.length} products found</span>
          </div>
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {searchResults.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm border">
              <p className="text-slate-500 text-lg">No products found matching your search.</p>
              <Link to="/" className="text-emerald-600 font-bold mt-4 inline-block">Clear Search</Link>
            </div>
          )}
        </section>
      )}

      {/* Categories Grid */}
      <section className="container mx-auto px-4">
        <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
          <Menu className="text-emerald-600" /> Main Categories
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map(cat => (
            <Link 
              key={cat.id} 
              to={`/category/${cat.slug}`}
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all text-center group"
            >
              <div className="w-20 h-20 mx-auto mb-4 overflow-hidden rounded-full bg-slate-100">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
              </div>
              <span className="font-semibold text-slate-700">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Product Sections */}
      <div className="container mx-auto px-4 space-y-16">
        {/* Flash Sale */}
        {sections.flash && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Zap className="text-orange-500 fill-orange-500" /> Flash Sale
              </h3>
              <Link to="/?section=flash" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.flash.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* Noyachor Market Exclusive */}
        {sections.noyachor_exclusive && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Award className="text-emerald-600" /> Noyachor Market Exclusive
              </h3>
              <Link to="/?section=noyachor_exclusive" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.noyachor_exclusive.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* No Advance Payment */}
        {sections.no_advance && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <ShieldCheck className="text-blue-600" /> Order without Advance Payment
              </h3>
              <Link to="/?section=no_advance" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.no_advance.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* New Products */}
        {sections.new && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Star className="text-yellow-500 fill-yellow-500" /> New Arrivals
              </h3>
              <Link to="/?section=new" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.new.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* Trending */}
        {sections.trending && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <TrendingUp className="text-emerald-600" /> Trending Products
              </h3>
              <Link to="/?section=trending" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.trending.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* Discount Offers */}
        {(sections.discount_20 || sections.discount_10 || sections.discount_5) && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Zap className="text-orange-500 fill-orange-500" /> Hot Discount Offers
              </h3>
              <div className="flex gap-4 text-sm">
                {sections.discount_20 && <Link to="/?section=discount_20" className="text-emerald-600 font-bold hover:underline">20% Off</Link>}
                {sections.discount_10 && <Link to="/?section=discount_10" className="text-emerald-600 font-bold hover:underline">10% Off</Link>}
                {sections.discount_5 && <Link to="/?section=discount_5" className="text-emerald-600 font-bold hover:underline">5% Off</Link>}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {[...(sections.discount_20 || []), ...(sections.discount_10 || []), ...(sections.discount_5 || [])].slice(0, 5).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Special Offers */}
        {sections.special && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Star className="text-red-500 fill-red-500" /> Special Offers
              </h3>
              <Link to="/?section=special" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.special.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* Exclusive */}
        {sections.exclusive && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Award className="text-purple-600" /> Exclusive Collection
              </h3>
              <Link to="/?section=exclusive" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.exclusive.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* Others product */}
        {sections.others && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Package className="text-slate-600" /> Others product
              </h3>
              <Link to="/?section=others" className="text-emerald-600 font-semibold hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {sections.others.slice(0, 5).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
