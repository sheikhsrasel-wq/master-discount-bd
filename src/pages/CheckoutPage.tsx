import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { useSettings } from '../context/SettingsContext';
import { toast } from 'react-hot-toast';
import { CreditCard, Truck, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, user, clearCart } = useApp();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    payment_method: 'cod',
    transaction_id: ''
  });

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  // Dynamic delivery charge based on address
  const isOutsideDhaka = formData.address.toLowerCase().includes('dhaka') === false && formData.address.length > 5;
  const deliveryCharge = isOutsideDhaka 
    ? parseInt(settings.delivery_charge_outside_dhaka || '120') 
    : parseInt(settings.delivery_charge_inside_dhaka || '60');
    
  const total = subtotal + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if ((formData.payment_method === 'bkash' || formData.payment_method === 'nagad') && !formData.transaction_id) {
      toast.error('Please enter Transaction ID');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          user_id: user?.id,
          total_amount: total,
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price
          }))
        })
      });

      if (res.ok) {
        toast.success('Order placed successfully!');
        clearCart();
        navigate('/');
      } else {
        toast.error('Failed to place order');
      }
    } catch (e) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return <div className="container mx-auto px-4 py-20 text-center">Your cart is empty</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Shipping Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Truck className="text-emerald-600" /> Shipping Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  required
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Full Address</label>
                <textarea
                  required
                  rows={3}
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="House #, Road #, Area, City"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                ></textarea>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CreditCard className="text-emerald-600" /> Payment Method
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className={`border-2 p-4 rounded-xl cursor-pointer transition-all flex flex-col items-center gap-2 ${formData.payment_method === 'cod' ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-emerald-200'}`}>
                <input type="radio" name="payment" value="cod" className="hidden" onChange={() => setFormData({...formData, payment_method: 'cod'})} />
                <span className="font-bold">Cash on Delivery</span>
                <span className="text-xs text-slate-500">Pay when you receive</span>
              </label>
              <label className={`border-2 p-4 rounded-xl cursor-pointer transition-all flex flex-col items-center gap-2 ${formData.payment_method === 'bkash' ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-emerald-200'}`}>
                <input type="radio" name="payment" value="bkash" className="hidden" onChange={() => setFormData({...formData, payment_method: 'bkash'})} />
                <span className="font-bold text-pink-600">bKash</span>
                <img 
                  src="https://freelogopng.com/images/all_img/1656234745bkash-app-logo.png" 
                  alt="bKash" 
                  className="h-8 object-contain" 
                  referrerPolicy="no-referrer"
                />
              </label>
              <label className={`border-2 p-4 rounded-xl cursor-pointer transition-all flex flex-col items-center gap-2 ${formData.payment_method === 'nagad' ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-emerald-200'}`}>
                <input type="radio" name="payment" value="nagad" className="hidden" onChange={() => setFormData({...formData, payment_method: 'nagad'})} />
                <span className="font-bold text-orange-600">Nagad</span>
                <img 
                  src="https://freelogopng.com/images/all_img/1679917202nagad-logo-png.png" 
                  alt="Nagad" 
                  className="h-8 object-contain" 
                  referrerPolicy="no-referrer"
                />
              </label>
            </div>

            {(formData.payment_method === 'bkash' || formData.payment_method === 'nagad') && (
              <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">পেমেন্ট নির্দেশাবলী</h4>
                    <p className="text-xs text-slate-500">আমাদের <span className="font-bold uppercase">{formData.payment_method}</span> নাম্বার: <span className="font-bold text-emerald-600">01990119028</span> এ ৳{total} সেন্ড মানি অথবা ক্যাশ আউট করুন।</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Transaction ID</label>
                  <input
                    type="text"
                    required
                    placeholder="ট্রানজেকশন আইডি এখানে লিখুন"
                    className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-0 outline-none transition-all font-mono"
                    value={formData.transaction_id}
                    onChange={(e) => setFormData({...formData, transaction_id: e.target.value})}
                  />
                  <p className="mt-2 text-xs text-slate-600 font-medium">সেন্ড মানি অথবা ক্যাশ আউট করে নিচে ফাঁকা স্থানে ট্রানজেকশন নাম্বারটি বসান বা কপি করে বসিয়ে দিন দিয়ে অর্ডারটি কনফার্ম করুন।</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border sticky top-32">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Your Order</h3>
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600 line-clamp-1 flex-grow mr-4">{item.title} x {item.quantity}</span>
                  <span className="font-bold">৳{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-4 mb-6">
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
            
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : (
                <>Confirm Order <CheckCircle size={20} /></>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
