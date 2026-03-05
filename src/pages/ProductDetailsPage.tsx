import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShoppingCart, Heart, Star, ShieldCheck, Truck, RotateCcw, Package } from 'lucide-react';
import { Product } from '../types';
import { useApp } from '../AppContext';
import { toast } from 'react-hot-toast';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addToCart, toggleWishlist, wishlist } = useApp();

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-96">Loading...</div>;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const images = JSON.parse(product.images);
  const isWishlisted = wishlist.some(p => p.id === product.id);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success('Added to cart!');
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-white border shadow-sm">
            <img 
              src={images[selectedImage] || 'https://picsum.photos/seed/product/800'} 
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-5 gap-4">
            {images.map((img: string, idx: number) => (
              <button 
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-emerald-600' : 'border-transparent'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="text-emerald-600 font-bold uppercase tracking-wider text-sm mb-2">{product.category_name}</p>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">{product.title}</h1>
            <div className="flex items-center gap-4">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill={i < Math.floor(product.rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="text-slate-500">({product.rating} Rating)</span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500">Code: {product.code}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-4xl font-bold text-emerald-600">৳{product.price}</span>
            {product.old_price > product.price && (
              <span className="text-xl text-slate-400 line-through">৳{product.old_price}</span>
            )}
            {product.discount_percentage > 0 && (
              <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-bold">
                {product.discount_percentage}% OFF
              </span>
            )}
          </div>

          <p className="text-slate-600 leading-relaxed border-b pb-6">
            {product.description}
          </p>

          <div className="grid grid-cols-2 gap-6 py-6 border-b">
            <div className="flex items-center gap-3">
              <Truck className="text-emerald-600" />
              <div>
                <p className="text-sm font-bold">Delivery Time</p>
                <p className="text-xs text-slate-500">{product.delivery_time}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-emerald-600" />
              <div>
                <p className="text-sm font-bold">Warranty</p>
                <p className="text-xs text-slate-500">{product.warranty}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="text-emerald-600" />
              <div>
                <p className="text-sm font-bold">Refund Policy</p>
                <p className="text-xs text-slate-500">{product.refund_policy}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Package className="text-emerald-600" />
              <div>
                <p className="text-sm font-bold">Stock Status</p>
                <p className={`text-xs font-bold ${product.stock_quantity > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {product.stock_quantity > 0 ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-6">
            <div className="flex items-center border rounded-xl overflow-hidden">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="px-4 py-3 hover:bg-slate-50 border-r"
              >
                -
              </button>
              <span className="px-6 font-bold">{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                className="px-4 py-3 hover:bg-slate-50 border-l"
              >
                +
              </button>
            </div>
            <button 
              onClick={handleAddToCart}
              className="flex-grow bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              <ShoppingCart size={20} /> Add to Cart
            </button>
            <button 
              onClick={() => toggleWishlist(product)}
              className={`p-4 rounded-xl border-2 transition-all ${isWishlisted ? 'bg-red-50 text-red-500 border-red-500' : 'border-slate-200 text-slate-400 hover:border-emerald-600 hover:text-emerald-600'}`}
            >
              <Heart size={24} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
