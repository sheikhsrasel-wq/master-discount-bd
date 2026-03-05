import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Eye } from 'lucide-react';
import { Product } from '../types';
import { useApp } from '../AppContext';
import { toast } from 'react-hot-toast';

export default function ProductCard({ product }: { product: Product, key?: any }) {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const images = JSON.parse(product.images);
  const isWishlisted = wishlist.some(p => p.id === product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product);
    toast.success('Added to cart!');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all group relative flex flex-col h-full">
      {/* Discount Badge */}
      {product.discount_percentage > 0 && (
        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md z-10">
          -{product.discount_percentage}%
        </div>
      )}

      {/* No Advance Badge */}
      {product.section === 'no_advance' && (
        <div className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-md z-10 uppercase tracking-wider">
          No Advance
        </div>
      )}

      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden rounded-t-xl bg-slate-100">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img 
            src={images[0] || 'https://picsum.photos/seed/product/400'} 
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </Link>
        
        {/* Hover Actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button 
            onClick={handleWishlist}
            className={`p-2 rounded-full ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-slate-800'} hover:scale-110 transition-transform`}
          >
            <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <Link 
            to={`/product/${product.id}`}
            className="p-2 bg-white text-slate-800 rounded-full hover:scale-110 transition-transform"
          >
            <Eye size={20} />
          </Link>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex flex-col flex-grow">
        <Link to={`/product/${product.id}`} className="text-sm font-medium text-slate-800 hover:text-emerald-600 line-clamp-2 mb-2 h-10">
          {product.title}
        </Link>
        
        <div className="flex items-center gap-1 mb-2">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} fill={i < Math.floor(product.rating) ? 'currentColor' : 'none'} />
            ))}
          </div>
          <span className="text-xs text-slate-400">({product.rating})</span>
        </div>

        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-emerald-600">৳{product.price}</span>
            {product.old_price > product.price && (
              <span className="text-sm text-slate-400 line-through">৳{product.old_price}</span>
            )}
          </div>

          <button 
            onClick={handleAddToCart}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors"
          >
            <ShoppingCart size={16} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
