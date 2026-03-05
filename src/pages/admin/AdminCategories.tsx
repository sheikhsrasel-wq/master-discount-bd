import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Image as ImageIcon, Edit2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Category } from '../../types';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', image: '' });

  const fetchCategories = () => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/categories', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setCategories);
  };

  useEffect(fetchCategories, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories';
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
      toast.success(editingId ? 'Category updated' : 'Category added');
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', slug: '', image: '' });
      fetchCategories();
    } else {
      toast.error('Failed to save category');
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, slug: cat.slug, image: cat.image });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this category? Products in this category might become inaccessible.')) return;
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      toast.success('Category deleted');
      fetchCategories();
    } else {
      toast.error('Failed to delete category');
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Category Management</h1>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ name: '', slug: '', image: '' });
            setShowModal(true);
          }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold"
        >
          <Plus size={20} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map(cat => (
          <div key={cat.id} className="bg-white rounded-2xl shadow-sm border overflow-hidden group">
            <div className="relative h-32 bg-slate-100">
              <img src={cat.image} alt={cat.name} className="w-full h-full object-contain p-4" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={() => handleEdit(cat)}
                  className="p-2 bg-white rounded-full text-slate-800 hover:bg-emerald-500 hover:text-white transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(cat.id)}
                  className="p-2 bg-white rounded-full text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="p-4 text-center">
              <h3 className="font-bold text-slate-800">{cat.name}</h3>
              <p className="text-xs text-slate-500 mt-1">/{cat.slug}</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold mb-6">{editingId ? 'Edit Category' : 'Add New Category'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Category Name</label>
                <input 
                  required
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.name}
                  onChange={e => {
                    const name = e.target.value;
                    setFormData({
                      ...formData, 
                      name,
                      slug: editingId ? formData.slug : generateSlug(name)
                    });
                  }}
                  placeholder="e.g. Others product"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Slug</label>
                <input 
                  required
                  className="w-full border rounded-lg px-4 py-2 bg-slate-50 text-slate-500"
                  value={formData.slug}
                  onChange={e => setFormData({...formData, slug: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Image URL</label>
                <input 
                  required
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.image}
                  onChange={e => setFormData({...formData, image: e.target.value})}
                  placeholder="https://example.com/image.png"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border py-2 rounded-lg font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700 transition-colors">
                  {editingId ? 'Update' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
