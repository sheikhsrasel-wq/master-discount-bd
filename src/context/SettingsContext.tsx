import React, { createContext, useContext, useState, useEffect } from 'react';

interface Settings {
  site_name: string;
  contact_phone: string;
  contact_email: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  delivery_charge_inside_dhaka: string;
  delivery_charge_outside_dhaka: string;
  [key: string]: string;
}

const defaultSettings: Settings = {
  site_name: 'Master Discount Bd',
  contact_phone: '+880 1700 000000',
  contact_email: 'info@masterdiscount.bd',
  address: 'Uttara, Dhaka, Bangladesh',
  facebook_url: '#',
  instagram_url: '#',
  twitter_url: '#',
  delivery_charge_inside_dhaka: '60',
  delivery_charge_outside_dhaka: '120',
};

const SettingsContext = createContext<{
  settings: Settings;
  refreshSettings: () => Promise<void>;
}>({
  settings: defaultSettings,
  refreshSettings: async () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  const refreshSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (Object.keys(data).length > 0) {
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
