import React, { useState, useEffect } from 'react';
import { Save, Globe, Phone, Mail, MapPin, Facebook, Instagram, Twitter, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useSettings } from '../../context/SettingsContext';

export default function AdminSettings() {
  const { refreshSettings } = useSettings();
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    site_name: 'Master Discount Bd',
    contact_phone: '+880 1700 000000',
    contact_email: 'info@masterdiscount.bd',
    address: 'Uttara, Dhaka, Bangladesh',
    facebook_url: 'https://facebook.com/masterdiscountbd',
    instagram_url: 'https://instagram.com/masterdiscountbd',
    twitter_url: 'https://twitter.com/masterdiscountbd',
    delivery_charge_inside_dhaka: '60',
    delivery_charge_outside_dhaka: '120',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/settings', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const s: Record<string, string> = {};
          data.forEach((item: any) => s[item.key] = item.value);
          setSettings(prev => ({ ...prev, ...s }));
        }
      });
  }, []);

  const handleSaveSection = async (keys: string[]) => {
    const token = localStorage.getItem('token');
    try {
      const promises = keys.map(key => 
        fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ key, value: settings[key] })
        })
      );
      await Promise.all(promises);
      await refreshSettings();
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Error saving settings');
    }
  };

  const handleSaveAll = async () => {
    setIsSavingAll(true);
    const allKeys = Object.keys(settings);
    await handleSaveSection(allKeys);
    setIsSavingAll(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-bold text-slate-800">Website Settings Control</h1>
        <button 
          onClick={handleSaveAll}
          disabled={isSavingAll}
          className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 disabled:opacity-50"
        >
          <Save size={20} /> {isSavingAll ? 'Saving All...' : 'Save All Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-emerald-600 font-bold">
              <Globe size={20} /> General Information
            </div>
            <button 
              onClick={() => handleSaveSection(['site_name', 'contact_phone', 'contact_email', 'address'])}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 transition-colors"
            >
              <Save size={16} /> Save Section
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Website Name</label>
              <input 
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                value={settings.site_name}
                onChange={e => setSettings({...settings, site_name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contact Phone</label>
              <input 
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                value={settings.contact_phone}
                onChange={e => setSettings({...settings, contact_phone: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contact Email</label>
              <input 
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                value={settings.contact_email}
                onChange={e => setSettings({...settings, contact_email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <textarea 
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none h-24"
                value={settings.address}
                onChange={e => setSettings({...settings, address: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Delivery & Social */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <ShieldCheck size={20} /> Delivery Charges
              </div>
              <button 
                onClick={() => handleSaveSection(['delivery_charge_inside_dhaka', 'delivery_charge_outside_dhaka'])}
                className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 transition-colors"
              >
                <Save size={16} /> Save Section
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Inside Dhaka (৳)</label>
                <input 
                  type="number"
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={settings.delivery_charge_inside_dhaka || ''}
                  onChange={e => setSettings({...settings, delivery_charge_inside_dhaka: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Outside Dhaka (৳)</label>
                <input 
                  type="number"
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={settings.delivery_charge_outside_dhaka || ''}
                  onChange={e => setSettings({...settings, delivery_charge_outside_dhaka: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <Facebook size={20} /> Social Media Links
              </div>
              <button 
                onClick={() => handleSaveSection(['facebook_url', 'instagram_url', 'twitter_url'])}
                className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 transition-colors"
              >
                <Save size={16} /> Save Section
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Facebook URL</label>
                <input 
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={settings.facebook_url}
                  onChange={e => setSettings({...settings, facebook_url: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Instagram URL</label>
                <input 
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={settings.instagram_url}
                  onChange={e => setSettings({...settings, instagram_url: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Twitter URL</label>
                <input 
                  className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  value={settings.twitter_url}
                  onChange={e => setSettings({...settings, twitter_url: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
