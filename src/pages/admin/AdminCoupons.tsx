import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Ticket, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Coupon {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  expiry_date: string;
  is_active: number;
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ 
    code: '', 
    discount_type: 'percentage', 
    discount_value: 0, 
    min_order_amount: 0, 
    expiry_date: '' 
  });

  const fetchCoupons = () => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/coupons', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setCoupons);
  };

  useEffect(fetchCoupons, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(newCoupon)
    });
    if (res.ok) {
      toast.success('Coupon created');
      setShowAddModal(false);
      setNewCoupon({ code: '', discount_type: 'percentage', discount_value: 0, min_order_amount: 0, expiry_date: '' });
      fetchCoupons();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Coupon & Discount Management</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold"
        >
          <Plus size={20} /> Create Coupon
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Code</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Discount</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Min Order</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Expiry</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Status</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {coupons.map(coupon => (
              <tr key={coupon.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Ticket size={18} className="text-emerald-600" />
                    <span className="font-bold text-slate-800">{coupon.code}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `৳${coupon.discount_value}`}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">৳{coupon.min_order_amount}</td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(coupon.expiry_date).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${coupon.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {coupon.is_active ? 'Active' : 'Expired'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-red-600 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Create New Coupon</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Coupon Code</label>
                <input 
                  required
                  className="w-full border rounded-lg px-4 py-2 uppercase"
                  value={newCoupon.code}
                  onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select 
                    className="w-full border rounded-lg px-4 py-2"
                    value={newCoupon.discount_type}
                    onChange={e => setNewCoupon({...newCoupon, discount_type: e.target.value})}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Value</label>
                  <input 
                    type="number"
                    required
                    className="w-full border rounded-lg px-4 py-2"
                    value={newCoupon.discount_value || ''}
                    onChange={e => setNewCoupon({...newCoupon, discount_value: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Min Order Amount (৳)</label>
                <input 
                  type="number"
                  required
                  className="w-full border rounded-lg px-4 py-2"
                  value={newCoupon.min_order_amount || ''}
                  onChange={e => setNewCoupon({...newCoupon, min_order_amount: parseFloat(e.target.value) || 0})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Expiry Date</label>
                <input 
                  type="date"
                  required
                  className="w-full border rounded-lg px-4 py-2"
                  value={newCoupon.expiry_date}
                  onChange={e => setNewCoupon({...newCoupon, expiry_date: e.target.value})}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 border py-2 rounded-lg font-bold">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold">Create Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
