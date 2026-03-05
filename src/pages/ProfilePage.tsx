import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, ShieldAlert, X, CheckCircle2, AlertCircle, Camera, Package, ShoppingBag, Eye, Clock, Truck, CheckCircle, XCircle, ChevronRight, Trash2 } from 'lucide-react';
import { useApp } from '../AppContext';
import { Link, useNavigate } from 'react-router-dom';

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  title: string;
  code: string;
  images: string;
}

interface Order {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  payment_method: string;
  transaction_id?: string;
  total_amount: number;
  status: string;
  created_at: string;
  items?: OrderItem[];
}

export default function ProfilePage() {
  const { user, setUser, logout } = useApp();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<number | null>(null);
  const [activeModal, setActiveModal] = useState<'profile' | 'password' | 'delete' | 'order' | 'deleteOrder' | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, [user, navigate]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchOrderDetails = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedOrder(data);
        setActiveModal('order');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/orders/${orderToDelete}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== orderToDelete));
        setMessage({ type: 'success', text: 'Order deleted successfully!' });
        setActiveModal(null);
        setOrderToDelete(null);
      } else {
        const data = await res.json();
        setMessage({ type: 'error', text: data.error || 'Failed to delete order' });
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      setMessage({ type: 'error', text: 'An error occurred while deleting the order' });
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      setUser({ ...user, ...profileForm });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setActiveModal(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'confirmed': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'shipped': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'delivered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={14} />;
      case 'confirmed': return <CheckCircle size={14} />;
      case 'shipped': return <Truck size={14} />;
      case 'delivered': return <CheckCircle2 size={14} />;
      case 'cancelled': return <XCircle size={14} />;
      default: return <AlertCircle size={14} />;
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
      setMessage({ type: 'error', text: 'Passwords do not match!' });
      return;
    }
    setMessage({ type: 'success', text: 'Password changed successfully!' });
    setActiveModal(null);
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  const handleDeleteAccount = () => {
    logout();
    navigate('/');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size should be less than 2MB' });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setUser({ ...user, avatar: base64String });
        setMessage({ type: 'success', text: 'Profile photo updated!' });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">My Account</h1>
          <button 
            onClick={logout}
            className="px-6 py-2 bg-slate-100 text-slate-600 rounded-full font-bold hover:bg-slate-200 transition-colors text-sm"
          >
            Sign Out
          </button>
        </div>

        {message && (
          <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Info Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-24 bg-emerald-600/5" />
              <div className="relative z-10">
                <div className="relative inline-block mb-4">
                  <div className="w-28 h-28 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <User size={56} />
                    )}
                  </div>
                  <label className="absolute bottom-1 right-1 bg-emerald-600 text-white p-2.5 rounded-full cursor-pointer shadow-lg hover:bg-emerald-700 transition-all border-2 border-white transform hover:scale-110">
                    <Camera size={18} />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
                <h3 className="text-2xl font-black text-slate-800">{user?.name}</h3>
                <p className="text-emerald-600 text-sm font-bold uppercase tracking-wider mt-1">
                  {user?.role === 'admin' ? 'Administrator' : 'Valued Customer'}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Email</p>
                  <p className="text-sm font-semibold text-slate-700 truncate max-w-[180px]">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Phone</p>
                  <p className="text-sm font-semibold text-slate-700">{user?.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Member Since</p>
                  <p className="text-sm font-semibold text-slate-700">Feb 2026</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border">
              <h3 className="text-lg font-black mb-6 text-slate-800">Account Settings</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => setActiveModal('profile')}
                  className="w-full text-left px-5 py-3.5 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all font-bold text-slate-700 text-sm flex items-center justify-between group"
                >
                  Edit Profile
                  <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={() => setActiveModal('password')}
                  className="w-full text-left px-5 py-3.5 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all font-bold text-slate-700 text-sm flex items-center justify-between group"
                >
                  Change Password
                  <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={() => setActiveModal('delete')}
                  className="w-full text-left px-5 py-3.5 bg-red-50/50 text-red-600 rounded-2xl hover:bg-red-50 transition-all font-bold text-sm flex items-center gap-3"
                >
                  <ShieldAlert size={18} /> Delete Account
                </button>
              </div>
            </div>
          </div>

          {/* Activity Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border min-h-[500px]">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                  <ShoppingBag className="text-emerald-600" /> Recent Orders
                </h3>
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-black">
                  {orders.length} Orders
                </span>
              </div>

              {loadingOrders ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 bg-slate-50 animate-pulse rounded-2xl" />
                  ))}
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div 
                      key={order.id} 
                      className="group p-5 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-200 hover:bg-white transition-all shadow-sm hover:shadow-md"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                            <Package className="text-emerald-600" size={28} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-black text-slate-800">Order #{order.id}</span>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border flex items-center gap-1.5 ${getStatusColor(order.status)}`}>
                                {getStatusIcon(order.status)}
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 font-bold">
                              Placed on {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                          <div className="flex items-center justify-between md:justify-end gap-3">
                            <div className="text-right mr-3">
                              <p className="text-xs text-slate-400 font-bold uppercase">Total Amount</p>
                              <p className="text-lg font-black text-emerald-600">৳{order.total_amount.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => fetchOrderDetails(order.id)}
                                className="p-3 bg-white text-slate-600 rounded-2xl border border-slate-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all shadow-sm"
                                title="View Details"
                              >
                                <Eye size={20} />
                              </button>
                              {(order.status === 'pending' || order.status === 'cancelled') && (
                                <button 
                                  onClick={() => {
                                    setOrderToDelete(order.id);
                                    setActiveModal('deleteOrder');
                                  }}
                                  className="p-3 bg-white text-red-500 rounded-2xl border border-slate-200 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all shadow-sm"
                                  title="Delete Order"
                                >
                                  <Trash2 size={20} />
                                </button>
                              )}
                            </div>
                          </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag size={40} className="text-slate-200" />
                  </div>
                  <h4 className="text-xl font-black text-slate-800 mb-2">No orders found</h4>
                  <p className="text-slate-400 font-medium mb-8">You haven't placed any orders yet. Start exploring our collection!</p>
                  <Link 
                    to="/" 
                    className="px-8 py-3 bg-emerald-600 text-white rounded-full font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/10 inline-block"
                  >
                    Start Shopping
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-800">
                {activeModal === 'profile' && 'Update Profile'}
                {activeModal === 'password' && 'Change Password'}
                {activeModal === 'delete' && 'Delete Account'}
                {activeModal === 'order' && `Order Details #${selectedOrder?.id}`}
              </h3>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm border border-transparent hover:border-slate-200">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto">
              {activeModal === 'profile' && (
                <form onSubmit={handleUpdateProfile} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={profileForm.name}
                      onChange={e => setProfileForm({...profileForm, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">Email Address</label>
                    <input 
                      type="email" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={profileForm.email}
                      onChange={e => setProfileForm({...profileForm, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">Phone Number</label>
                    <input 
                      type="tel" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({...profileForm, phone: e.target.value})}
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/10 mt-4">
                    Save Changes
                  </button>
                </form>
              )}

              {activeModal === 'password' && (
                <form onSubmit={handleChangePassword} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">Current Password</label>
                    <input 
                      type="password" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={passwordForm.current}
                      onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">New Password</label>
                    <input 
                      type="password" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={passwordForm.new}
                      onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase ml-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-700"
                      value={passwordForm.confirm}
                      onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/10 mt-4">
                    Update Password
                  </button>
                </form>
              )}

              {activeModal === 'order' && selectedOrder && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase mb-1">Status</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border flex items-center gap-2 ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusIcon(selectedOrder.status)}
                        {selectedOrder.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400 font-bold uppercase mb-1">Date</p>
                      <p className="font-bold text-slate-700">{new Date(selectedOrder.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">Order Items</h4>
                    <div className="space-y-3">
                      {selectedOrder.items?.map((item, idx) => {
                        const images = JSON.parse(item.images || '[]');
                        return (
                          <div key={idx} className="flex items-center gap-4 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
                            <img 
                              src={images[0] || 'https://picsum.photos/seed/placeholder/100'} 
                              alt={item.title} 
                              className="w-16 h-16 object-cover rounded-xl"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-800 truncate">{item.title}</p>
                              <p className="text-xs text-slate-400 font-medium">Code: {item.code}</p>
                              <div className="flex items-center justify-between mt-1">
                                <p className="text-sm font-bold text-emerald-600">৳{item.price.toLocaleString()} x {item.quantity}</p>
                                <p className="text-sm font-black text-slate-800">৳{(item.price * item.quantity).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-5 bg-emerald-600 text-white rounded-[1.5rem] shadow-xl shadow-emerald-900/20">
                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/10">
                      <span className="font-bold opacity-80">Payment Method</span>
                      <div className="text-right">
                        <span className="font-black uppercase tracking-wider block">{selectedOrder.payment_method}</span>
                        {selectedOrder.transaction_id && (
                          <span className="text-[10px] font-mono opacity-70">TXID: {selectedOrder.transaction_id}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">Total Amount</span>
                      <span className="text-2xl font-black">৳{selectedOrder.total_amount.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <h4 className="text-xs font-black text-slate-400 uppercase">Shipping Address</h4>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed">
                      {selectedOrder.customer_name}<br />
                      {selectedOrder.phone}<br />
                      {selectedOrder.address}
                    </p>
                  </div>
                </div>
              )}

              {activeModal === 'delete' && (
                <div className="space-y-6">
                  <div className="p-5 bg-red-50 border border-red-100 rounded-[1.5rem] text-red-700 text-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <ShieldAlert className="text-red-600" size={24} />
                      <p className="font-black text-lg">Wait! Are you sure?</p>
                    </div>
                    <p className="font-medium leading-relaxed">This action is permanent and cannot be undone. All your data, including order history and wishlist, will be deleted forever from our servers.</p>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setActiveModal(null)}
                      className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleDeleteAccount}
                      className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-black hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'deleteOrder' && (
                <div className="space-y-6">
                  <div className="p-5 bg-amber-50 border border-amber-100 rounded-[1.5rem] text-amber-700 text-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <AlertCircle className="text-amber-600" size={24} />
                      <p className="font-black text-lg">Delete Order?</p>
                    </div>
                    <p className="font-medium leading-relaxed">Are you sure you want to delete this order? This action cannot be undone.</p>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setActiveModal(null)}
                      className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleDeleteOrder}
                      className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-black hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
                    >
                      Delete Order
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
