import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Image as ImageIcon, CheckCircle, XCircle, Upload, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  is_active: number;
}

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({ title: '', subtitle: '', image: '', link: '' });
  const [isUploading, setIsUploading] = useState(false);

  const fetchBanners = () => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/banners', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setBanners);
  };

  useEffect(fetchBanners, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size too large (max 5MB)');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, image: reader.result as string });
      setIsUploading(false);
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const url = editingBanner 
      ? `/api/admin/banners/${editingBanner.id}` 
      : '/api/admin/banners';
    
    const method = editingBanner ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      toast.success(editingBanner ? 'Banner updated' : 'Banner added');
      closeModal();
      fetchBanners();
    } else {
      toast.error('Failed to save banner');
    }
  };

  const openModal = (banner?: Banner) => {
    if (banner) {
      setEditingBanner(banner);
      setFormData({
        title: banner.title,
        subtitle: banner.subtitle,
        image: banner.image,
        link: banner.link
      });
    } else {
      setEditingBanner(null);
      setFormData({ title: '', subtitle: '', image: '', link: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBanner(null);
    setFormData({ title: '', subtitle: '', image: '', link: '' });
  };

  const toggleStatus = async (id: number, currentStatus: number) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/admin/banners/${id}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ is_active: currentStatus ? 0 : 1 })
    });
    if (res.ok) {
      toast.success('Status updated');
      fetchBanners();
    } else {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return;
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/admin/banners/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      toast.success('Banner deleted');
      fetchBanners();
    } else {
      toast.error('Failed to delete banner');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Banner Management</h1>
          <p className="text-slate-500 mt-1">Manage your homepage promotional banners</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
        >
          <Plus size={20} /> Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map(banner => (
          <div key={banner.id} className="bg-white rounded-2xl shadow-sm border overflow-hidden group hover:shadow-md transition-shadow">
            <div className="relative h-48">
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 flex gap-2">
                <button 
                  onClick={() => openModal(banner)}
                  className="bg-white/90 backdrop-blur p-2 rounded-lg text-slate-600 hover:text-emerald-600 shadow-sm"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(banner.id)}
                  className="bg-white/90 backdrop-blur p-2 rounded-lg text-slate-600 hover:text-red-600 shadow-sm"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg mb-1 text-slate-800">{banner.title}</h3>
              <p className="text-sm text-slate-500 mb-3">{banner.subtitle}</p>
              <div className="flex justify-between items-center pt-3 border-t">
                <button 
                  onClick={() => toggleStatus(banner.id, banner.is_active)}
                  className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full transition-colors ${
                    banner.is_active 
                    ? 'bg-emerald-50 text-emerald-600' 
                    : 'bg-slate-50 text-slate-400'
                  }`}
                >
                  {banner.is_active ? <CheckCircle size={16} /> : <XCircle size={16} />}
                  {banner.is_active ? 'Active' : 'Inactive'}
                </button>
                <span className="text-xs text-slate-400 truncate max-w-[120px]">{banner.link}</span>
              </div>
            </div>
          </div>
        ))}
        
        {banners.length === 0 && (
          <div className="col-span-full py-20 bg-white rounded-3xl border border-dashed flex flex-col items-center justify-center text-slate-400">
            <ImageIcon size={48} className="mb-4 opacity-20" />
            <p>No banners found. Add your first banner to get started.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-8 py-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">
                {editingBanner ? 'Edit Banner' : 'Add New Banner'}
              </h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Banner Title</label>
                  <input 
                    required
                    placeholder="e.g. Mega Summer Sale"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subtitle</label>
                  <input 
                    required
                    placeholder="e.g. Up to 50% Off"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    value={formData.subtitle}
                    onChange={e => setFormData({...formData, subtitle: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Banner Image</label>
                <div className="flex flex-col gap-4">
                  {formData.image && (
                    <div className="relative w-full h-32 rounded-xl overflow-hidden border">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, image: ''})}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow-lg"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  
                  <div className="flex gap-4">
                    <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 hover:border-emerald-500 hover:bg-emerald-50 cursor-pointer transition-all group">
                      <Upload className="text-slate-400 group-hover:text-emerald-600 mb-2" size={24} />
                      <span className="text-sm font-medium text-slate-600 group-hover:text-emerald-600">
                        {isUploading ? 'Uploading...' : 'Upload from Device'}
                      </span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange}
                        disabled={isUploading}
                      />
                    </label>
                    <div className="flex-1">
                      <input 
                        placeholder="Or paste Image URL"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 h-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                        value={formData.image}
                        onChange={e => setFormData({...formData, image: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Link URL</label>
                <input 
                  required
                  placeholder="e.g. /category/mobile"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  value={formData.link}
                  onChange={e => setFormData({...formData, link: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="flex-1 border border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isUploading || !formData.image}
                  className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingBanner ? 'Update Banner' : 'Add Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
