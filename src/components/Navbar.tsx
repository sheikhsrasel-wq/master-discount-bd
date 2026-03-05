import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, Menu, X, ChevronDown } from 'lucide-react';
import { useApp } from '../AppContext';
import { useSettings } from '../context/SettingsContext';
import { Category } from '../types';

export default function Navbar() {
  const { user, cart, wishlist, logout } = useApp();
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(setCategories);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${searchQuery}`);
    }
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-emerald-600 text-white py-2 text-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <span>Welcome to {settings.site_name}!</span>
          <div className="flex gap-4">
            <Link to="/contact" className="hover:underline">Contact Us</Link>
            <Link to="/track-order" className="hover:underline">Track Order</Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-emerald-600 flex-shrink-0">
            {settings.site_name}
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-grow max-w-2xl relative">
            <input
              type="text"
              placeholder="Search for products..."
              className="w-full border-2 border-emerald-600 rounded-full px-6 py-2 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-600 text-white p-2 rounded-full hover:bg-emerald-700">
              <Search size={20} />
            </button>
          </form>

          {/* Icons */}
          <div className="flex items-center gap-6">
            <Link to="/wishlist" className="relative text-slate-600 hover:text-emerald-600">
              <Heart size={24} />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative text-slate-600 hover:text-emerald-600">
              <ShoppingCart size={24} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </Link>
            
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 text-slate-600 hover:text-emerald-600"
              >
                {user?.avatar ? (
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-100">
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ) : (
                  <User size={24} />
                )}
                <span className="hidden md:inline text-sm font-medium">
                  {user ? user.name.split(' ')[0] : 'Account'}
                </span>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-xl py-2 z-50">
                  {user ? (
                    <>
                      <Link to="/profile" className="block px-4 py-2 hover:bg-slate-50">Profile</Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="block px-4 py-2 hover:bg-slate-50 font-bold text-emerald-600">Admin Panel</Link>
                      )}
                      <button onClick={logout} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-red-600">Logout</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="block px-4 py-2 hover:bg-slate-50">Login</Link>
                      <Link to="/register" className="block px-4 py-2 hover:bg-slate-50">Register</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <button className="md:hidden text-slate-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="border-t hidden md:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-8 py-3">
            <div className="relative group">
              <button className="flex items-center gap-2 font-semibold text-slate-800">
                <Menu size={20} />
                All Categories
                <ChevronDown size={16} />
              </button>
              <div className="absolute top-full left-0 w-64 bg-white border shadow-xl hidden group-hover:block z-50">
                {categories.map(cat => (
                  <Link 
                    key={cat.id} 
                    to={`/category/${cat.slug}`}
                    className="block px-4 py-3 hover:bg-emerald-50 hover:text-emerald-600 border-b last:border-0"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex gap-6 text-sm font-medium text-slate-600">
              <Link to="/" className="hover:text-emerald-600">Home</Link>
              <Link to="/?section=flash" className="hover:text-emerald-600">Flash Sale</Link>
              <Link to="/?section=no_advance" className="hover:text-emerald-600 whitespace-nowrap">Order without Advance Payment</Link>
              <Link to="/?section=special" className="hover:text-emerald-600">Special Offers</Link>
              <Link to="/?section=exclusive" className="hover:text-emerald-600">Exclusive</Link>
              <div className="relative group">
                <button className="hover:text-emerald-600 flex items-center gap-1">
                  Discount Offers <ChevronDown size={14} />
                </button>
                <div className="absolute top-full left-0 w-48 bg-white border shadow-xl hidden group-hover:block z-50">
                  <Link to="/?section=discount_20" className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-600 border-b">20% Discount</Link>
                  <Link to="/?section=discount_10" className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-600 border-b">10% Discount</Link>
                  <Link to="/?section=discount_5" className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-600">5% Discount</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t p-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full border rounded-full px-4 py-2 pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-emerald-600 p-1">
              <Search size={20} />
            </button>
          </form>
          <div className="space-y-2">
            <p className="font-bold text-slate-800 border-b pb-2">Categories</p>
            {categories.map(cat => (
              <Link key={cat.id} to={`/category/${cat.slug}`} className="block py-2 text-slate-600">{cat.name}</Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
