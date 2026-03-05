import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Image as ImageIcon, X } from 'lucide-react';
import { Product, Category } from '../../types';
import { toast } from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    description: '',
    price: 0,
    old_price: 0,
    discount_percentage: 0,
    stock_quantity: 0,
    category_id: 0,
    section: 'new',
    delivery_time: '2-3 Days',
    delivery_charge: 60,
    warranty: 'No Warranty',
    refund_policy: '7 Days Refund',
    images: [] as string[]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);
      setProducts(await pRes.json());
      setCategories(await cRes.json());
    } catch (e) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success(editingId ? 'Product updated' : 'Product added');
        setIsModalOpen(false);
        setEditingId(null);
        resetForm();
        fetchData();
      } else {
        toast.error('Operation failed');
      }
    } catch (e) {
      toast.error('Error saving product');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '', code: '', description: '', price: 0, old_price: 0,
      discount_percentage: 0, stock_quantity: 0, category_id: 0,
      section: 'new', delivery_time: '2-3 Days', delivery_charge: 60,
      warranty: 'No Warranty', refund_policy: '7 Days Refund', images: []
    });
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setFormData({
      title: p.title,
      code: p.code,
      description: p.description,
      price: p.price,
      old_price: p.old_price,
      discount_percentage: p.discount_percentage,
      stock_quantity: p.stock_quantity,
      category_id: p.category_id,
      section: p.section,
      delivery_time: p.delivery_time,
      delivery_charge: p.delivery_charge,
      warranty: p.warranty,
      refund_policy: p.refund_policy,
      images: JSON.parse(p.images)
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Product deleted');
        fetchData();
      }
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, base64String]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Product Management</h1>
        <button 
          onClick={() => { resetForm(); setEditingId(null); setIsModalOpen(true); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
        >
          <Plus size={20} /> Add New Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-sm uppercase font-bold">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Section</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden">
                        <img src={JSON.parse(p.images)[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{p.title}</p>
                        <p className="text-xs text-slate-400">Code: {p.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.category_name}</td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-emerald-600">৳{p.price}</p>
                    {p.old_price > p.price && <p className="text-xs text-slate-400 line-through">৳{p.old_price}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.stock_quantity > 10 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {p.stock_quantity} in stock
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase">
                      {p.section}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleEdit(p)} className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"><Edit2 size={18} /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-2xl font-bold">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Product Title</label>
                  <input 
                    type="text" required className="w-full border p-3 rounded-xl"
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Product Code</label>
                  <input 
                    type="text" required className="w-full border p-3 rounded-xl"
                    value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Category</label>
                  <select 
                    required className="w-full border p-3 rounded-xl"
                    value={formData.category_id} onChange={e => setFormData({...formData, category_id: parseInt(e.target.value) || 0})}
                  >
                    <option value="0">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Price (৳)</label>
                  <input 
                    type="number" required className="w-full border p-3 rounded-xl"
                    value={formData.price || ''} onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Old Price (৳)</label>
                  <input 
                    type="number" className="w-full border p-3 rounded-xl"
                    value={formData.old_price || ''} onChange={e => setFormData({...formData, old_price: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Stock Quantity</label>
                  <input 
                    type="number" required className="w-full border p-3 rounded-xl"
                    value={formData.stock_quantity || ''} onChange={e => setFormData({...formData, stock_quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Section</label>
                  <select 
                    required className="w-full border p-3 rounded-xl"
                    value={formData.section} 
                    onChange={e => {
                      const section = e.target.value as any;
                      let discount = formData.discount_percentage;
                      if (section === 'discount_20') discount = 20;
                      if (section === 'discount_10') discount = 10;
                      if (section === 'discount_5') discount = 5;
                      setFormData({...formData, section, discount_percentage: discount});
                    }}
                  >
                    <option value="new">New Product</option>
                    <option value="flash">Flash Sale</option>
                    <option value="special">Special Product</option>
                    <option value="exclusive">Exclusive</option>
                    <option value="trending">Trending</option>
                    <option value="popular">Popular</option>
                    <option value="no_advance">Order without Advance Payment</option>
                    <option value="noyachor_exclusive">Noyachor Market Exclusive</option>
                    <option value="discount_20">Discount 20%</option>
                    <option value="discount_10">Discount 10%</option>
                    <option value="discount_5">Discount 5%</option>
                    <option value="others">Others product</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Discount Percentage (%)</label>
                  <input 
                    type="number" className="w-full border p-3 rounded-xl"
                    value={formData.discount_percentage || ''} 
                    onChange={e => setFormData({...formData, discount_percentage: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Delivery Time</label>
                  <input 
                    type="text" className="w-full border p-3 rounded-xl"
                    value={formData.delivery_time} onChange={e => setFormData({...formData, delivery_time: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Delivery Charge (৳)</label>
                  <input 
                    type="number" className="w-full border p-3 rounded-xl"
                    value={formData.delivery_charge || ''} onChange={e => setFormData({...formData, delivery_charge: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Warranty</label>
                  <input 
                    type="text" className="w-full border p-3 rounded-xl"
                    value={formData.warranty} onChange={e => setFormData({...formData, warranty: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Refund Policy</label>
                  <input 
                    type="text" className="w-full border p-3 rounded-xl"
                    value={formData.refund_policy} onChange={e => setFormData({...formData, refund_policy: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">Description</label>
                <textarea 
                  rows={4} className="w-full border p-3 rounded-xl"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold mb-4">Product Images (Upload 4+ images)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {formData.images.map((img, i) => (
                    <div key={i} className="aspect-square rounded-xl border relative overflow-hidden group shadow-sm">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, images: formData.images.filter((_, idx) => idx !== i)})}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-slate-400 hover:text-emerald-600 hover:border-emerald-600 transition-all cursor-pointer bg-slate-50 hover:bg-emerald-50">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleFileUpload}
                    />
                    <Plus size={24} />
                    <span className="text-xs mt-1 font-bold">Upload Images</span>
                  </label>
                </div>
                <p className="text-xs text-slate-400 mt-2 italic">* You can select multiple images at once from your device.</p>
              </div>

              <div className="flex justify-end gap-4 pt-8">
                <button 
                  type="button" onClick={() => setIsModalOpen(false)}
                  className="px-8 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-8 py-3 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
