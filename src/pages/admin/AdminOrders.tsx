import React, { useState, useEffect } from 'react';
import { Search, Eye, Printer, CheckCircle, XCircle, Clock, Truck, X } from 'lucide-react';
import { Order } from '../../types';
import { toast } from 'react-hot-toast';

interface OrderDetail extends Order {
  items: any[];
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setOrders(await res.json());
    } catch (e) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast.success('Status updated');
        fetchOrders();
      }
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-600';
      case 'confirmed': return 'bg-blue-100 text-blue-600';
      case 'shipped': return 'bg-purple-100 text-purple-600';
      case 'delivered': return 'bg-emerald-100 text-emerald-600';
      case 'cancelled': return 'bg-red-100 text-red-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const fetchOrderDetails = async (id: number) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/admin/orders/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setSelectedOrder(data);
    setShowInvoice(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Order Management</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search orders by ID or customer..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-sm uppercase font-bold">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">#ORD-{order.id}</td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{order.customer_name}</p>
                    <p className="text-xs text-slate-400">{order.phone}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-600">৳{order.total_amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <select 
                        className="text-xs border rounded px-2 py-1 outline-none"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button onClick={() => fetchOrderDetails(order.id)} className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"><Eye size={18} /></button>
                      <button onClick={() => fetchOrderDetails(order.id)} className="p-2 text-slate-400 hover:text-slate-800 transition-colors"><Printer size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 print:p-0">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:rounded-none">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10 print:hidden">
              <h2 className="text-2xl font-bold">Order Invoice</h2>
              <div className="flex gap-4">
                <button onClick={handlePrint} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold">
                  <Printer size={18} /> Print
                </button>
                <button onClick={() => setShowInvoice(false)} className="text-slate-400 hover:text-slate-800"><X size={24} /></button>
              </div>
            </div>
            
            <div className="p-12 space-y-8" id="printable-invoice">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-emerald-600">Master Discount Bd</h1>
                  <p className="text-slate-500 text-sm mt-1">Dhaka, Bangladesh</p>
                  <p className="text-slate-500 text-sm">Phone: +880 1234 567890</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-slate-800">INVOICE</h2>
                  <p className="text-slate-500 font-bold">#ORD-{selectedOrder.id}</p>
                  <p className="text-slate-500 text-sm">Date: {new Date(selectedOrder.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-12 border-y py-8">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Bill To:</h4>
                  <p className="font-bold text-slate-800">{selectedOrder.customer_name}</p>
                  <p className="text-slate-600 text-sm">{selectedOrder.phone}</p>
                  <p className="text-slate-600 text-sm">{selectedOrder.shipping_address}</p>
                </div>
                <div className="text-right">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Order Info:</h4>
                  <p className="text-slate-600 text-sm">Payment: <span className="font-bold uppercase">{selectedOrder.payment_method}</span></p>
                  {selectedOrder.transaction_id && (
                    <p className="text-slate-600 text-sm">Transaction ID: <span className="font-mono font-bold text-emerald-600">{selectedOrder.transaction_id}</span></p>
                  )}
                  <p className="text-slate-600 text-sm">Status: <span className="font-bold uppercase">{selectedOrder.status}</span></p>
                </div>
              </div>

              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="py-4 font-bold text-slate-800">Product</th>
                    <th className="py-4 font-bold text-slate-800 text-center">Qty</th>
                    <th className="py-4 font-bold text-slate-800 text-right">Price</th>
                    <th className="py-4 font-bold text-slate-800 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedOrder.items.map((item, i) => (
                    <tr key={i}>
                      <td className="py-4">
                        <p className="font-bold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-400">Code: {item.code}</p>
                      </td>
                      <td className="py-4 text-center">{item.quantity}</td>
                      <td className="py-4 text-right">৳{item.price}</td>
                      <td className="py-4 text-right font-bold">৳{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end pt-8">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>৳{selectedOrder.total_amount - 60}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span>৳60</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-emerald-600 border-t pt-2">
                    <span>Total</span>
                    <span>৳{selectedOrder.total_amount}</span>
                  </div>
                </div>
              </div>

              <div className="pt-12 text-center border-t">
                <p className="text-slate-400 text-sm">Thank you for shopping with Master Discount Bd!</p>
                <p className="text-slate-400 text-xs mt-1">This is a computer-generated invoice.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
