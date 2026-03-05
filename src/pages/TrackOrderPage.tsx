import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Package, Search, Truck, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      if (orderId.length < 5) {
        toast.error('Order not found. Please check your Order ID.');
        setTrackingData(null);
      } else {
        setTrackingData({
          id: orderId,
          status: 'In Transit',
          lastUpdate: new Date().toLocaleString(),
          steps: [
            { title: 'Order Placed', time: 'Oct 10, 2023 10:00 AM', completed: true },
            { title: 'Processing', time: 'Oct 10, 2023 02:00 PM', completed: true },
            { title: 'Shipped', time: 'Oct 11, 2023 09:00 AM', completed: true },
            { title: 'In Transit', time: 'Oct 12, 2023 11:00 AM', completed: false },
            { title: 'Delivered', time: 'Expected by Oct 14', completed: false },
          ]
        });
      }
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-6">
            <Package size={32} />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Track Your Order</h1>
          <p className="text-slate-600">Enter your order ID to see the current status of your delivery.</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8">
          <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-4">
            <div className="flex-grow relative">
              <input 
                type="text" 
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Enter Order ID (e.g., #12345)"
                className="w-full px-6 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
            <button 
              disabled={loading}
              type="submit"
              className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Search size={20} />
                  Track Now
                </>
              )}
            </button>
          </form>
        </div>

        {trackingData && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex justify-between items-center mb-8 pb-6 border-b">
              <div>
                <p className="text-sm text-slate-500 mb-1">Order ID</p>
                <h3 className="text-xl font-bold text-slate-900">{trackingData.id}</h3>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500 mb-1">Status</p>
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-bold">
                  {trackingData.status}
                </span>
              </div>
            </div>

            <div className="space-y-8">
              {trackingData.steps.map((step: any, index: number) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.completed ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                      {step.completed ? <CheckCircle size={18} /> : <Clock size={18} />}
                    </div>
                    {index < trackingData.steps.length - 1 && (
                      <div className={`w-0.5 h-full ${step.completed ? 'bg-emerald-600' : 'bg-slate-100'}`}></div>
                    )}
                  </div>
                  <div className="pb-8">
                    <h4 className={`font-bold ${step.completed ? 'text-slate-900' : 'text-slate-400'}`}>{step.title}</h4>
                    <p className="text-sm text-slate-500">{step.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
