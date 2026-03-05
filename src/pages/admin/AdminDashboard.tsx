import { useState, useEffect } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, LogOut, Plus, Search, Edit2, Trash2, CheckCircle, XCircle, Clock, Truck, Image as ImageIcon, Ticket, ClipboardList, BarChart3, ArrowUpRight } from 'lucide-react';
import { Link, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../AppContext';
import { useSettings } from '../../context/SettingsContext';
import { toast } from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

// New Admin Sub-pages
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminCustomers from './AdminCustomers';
import AdminBanners from './AdminBanners';
import AdminCoupons from './AdminCoupons';
import AdminSettings from './AdminSettings';
import AdminLogs from './AdminLogs';
import AdminReports from './AdminReports';
import AdminCategories from './AdminCategories';

export default function AdminDashboard() {
  const { logout } = useApp();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState({ totalSales: 0, totalOrders: 0, totalProducts: 0, totalCustomers: 0 });

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setStats);
  }, []);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Package, label: 'Products', path: '/admin/products' },
    { icon: ClipboardList, label: 'Categories', path: '/admin/categories' },
    { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
    { icon: Users, label: 'Customers', path: '/admin/customers' },
    { icon: ImageIcon, label: 'Banners', path: '/admin/banners' },
    { icon: Ticket, label: 'Coupons', path: '/admin/coupons' },
    { icon: BarChart3, label: 'Reports', path: '/admin/reports' },
    { icon: ClipboardList, label: 'Activity Logs', path: '/admin/logs' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const chartData = [
    { name: 'Jan', sales: 4000 },
    { name: 'Feb', sales: 3000 },
    { name: 'Mar', sales: 2000 },
    { name: 'Apr', sales: 2780 },
    { name: 'May', sales: 1890 },
    { name: 'Jun', sales: 2390 },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-emerald-500">Admin Panel</h2>
          <p className="text-xs text-slate-500 mt-1">{settings.site_name}</p>
        </div>
        <nav className="flex-grow p-4 space-y-2">
          {menuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${location.pathname === item.path ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800'}`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-red-500/10 text-red-400 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 overflow-y-auto">
        <Routes>
          <Route path="/" element={
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Dashboard Overview</h1>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-xs font-bold flex items-center gap-1">
                    <Clock size={14} /> Real-time Updates
                  </span>
                </div>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border group hover:border-emerald-500 transition-colors">
                  <p className="text-slate-500 text-sm font-medium">Total Sales</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">৳{stats.totalSales}</h3>
                  <div className="mt-4 flex items-center gap-1 text-xs text-emerald-600 font-bold">
                    <ArrowUpRight size={14} /> +12.5% <span className="text-slate-400 font-normal ml-1">vs last month</span>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border group hover:border-emerald-500 transition-colors">
                  <p className="text-slate-500 text-sm font-medium">Total Orders</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalOrders}</h3>
                  <div className="mt-4 flex items-center gap-1 text-xs text-emerald-600 font-bold">
                    <ArrowUpRight size={14} /> +5.2% <span className="text-slate-400 font-normal ml-1">vs last month</span>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border group hover:border-emerald-500 transition-colors">
                  <p className="text-slate-500 text-sm font-medium">Total Products</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalProducts}</h3>
                  <div className="mt-4 text-xs text-slate-400 font-bold">Active in store</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border group hover:border-emerald-500 transition-colors">
                  <p className="text-slate-500 text-sm font-medium">Total Customers</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.totalCustomers}</h3>
                  <div className="mt-4 flex items-center gap-1 text-xs text-emerald-600 font-bold">
                    <ArrowUpRight size={14} /> +8.1% <span className="text-slate-400 font-normal ml-1">vs last month</span>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border">
                  <div className="flex justify-between items-center mb-8">
                    <h4 className="text-lg font-bold">Revenue & Sales Trend</h4>
                    <select className="text-xs border rounded px-2 py-1 outline-none">
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                      <option>This Year</option>
                    </select>
                  </div>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip 
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        />
                        <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={4} dot={{r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border">
                  <h4 className="text-lg font-bold mb-8">Quick Actions</h4>
                  <div className="grid grid-cols-1 gap-4">
                    <Link to="/admin/products" className="flex items-center gap-4 p-4 rounded-xl border hover:bg-emerald-50 hover:border-emerald-200 transition-all group">
                      <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <Plus size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">Add Product</p>
                        <p className="text-xs text-slate-500">List a new item</p>
                      </div>
                    </Link>
                    <Link to="/admin/banners" className="flex items-center gap-4 p-4 rounded-xl border hover:bg-blue-50 hover:border-blue-200 transition-all group">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <ImageIcon size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">Update Banners</p>
                        <p className="text-xs text-slate-500">Change hero images</p>
                      </div>
                    </Link>
                    <Link to="/admin/coupons" className="flex items-center gap-4 p-4 rounded-xl border hover:bg-purple-50 hover:border-purple-200 transition-all group">
                      <div className="p-3 bg-purple-100 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <Ticket size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">Create Coupon</p>
                        <p className="text-xs text-slate-500">Run a promotion</p>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          } />
          <Route path="/products" element={<AdminProducts />} />
          <Route path="/categories" element={<AdminCategories />} />
          <Route path="/orders" element={<AdminOrders />} />
          <Route path="/customers" element={<AdminCustomers />} />
          <Route path="/banners" element={<AdminBanners />} />
          <Route path="/coupons" element={<AdminCoupons />} />
          <Route path="/settings" element={<AdminSettings />} />
          <Route path="/logs" element={<AdminLogs />} />
          <Route path="/reports" element={<AdminReports />} />
        </Routes>
      </main>
    </div>
  );
}
