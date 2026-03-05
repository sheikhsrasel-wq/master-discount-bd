import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { useApp } from '../AppContext';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity } = useApp();

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const deliveryCharge = cart.length > 0 ? 60 : 0;
  const total = subtotal + deliveryCharge;

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={48} className="text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => {
            const images = JSON.parse(item.images);
            return (
              <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border flex gap-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                  <img src={images[0]} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div className="flex justify-between gap-4">
                    <Link to={`/product/${item.id}`} className="font-bold text-slate-800 hover:text-emerald-600 line-clamp-1">
                      {item.title}
                    </Link>
                    <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500">
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center border rounded-lg overflow-hidden">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 px-3 hover:bg-slate-50 border-r"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 font-bold text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 px-3 hover:bg-slate-50 border-l"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-600 font-bold">৳{item.price * item.quantity}</p>
                      <p className="text-xs text-slate-400">৳{item.price} each</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border sticky top-32">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Order Summary</h3>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>৳{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span>৳{deliveryCharge}</span>
              </div>
              <div className="border-t pt-4 flex justify-between font-bold text-xl text-slate-800">
                <span>Total</span>
                <span className="text-emerald-600">৳{total}</span>
              </div>
            </div>
            
            <Link 
              to="/checkout"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              Proceed to Checkout <ArrowRight size={20} />
            </Link>

            <div className="mt-6 pt-6 border-t">
              <p className="text-sm font-bold text-slate-800 mb-4">We Accept</p>
              <div className="flex gap-4">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Bkash_logo.svg/2560px-Bkash_logo.svg.png" alt="bKash" className="h-6" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png" alt="Nagad" className="h-6" />
                <span className="text-xs font-bold text-slate-400 border px-2 rounded flex items-center">COD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
