import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="text-2xl font-bold text-emerald-500">
              {settings.site_name}
            </Link>
            <p className="text-sm leading-relaxed">
              Your one-stop destination for the best deals in Bangladesh. Quality products at unbeatable prices.
            </p>
            <div className="flex gap-4">
              <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors"><Facebook size={20} /></a>
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors"><Instagram size={20} /></a>
              <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors"><Twitter size={20} /></a>
              <a href="#" className="hover:text-emerald-500 transition-colors"><Youtube size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <Link to="/customer-service" className="hover:text-emerald-500 transition-colors">
              <h4 className="text-white font-bold mb-6">Quick Links</h4>
            </Link>
            <ul className="space-y-4 text-sm">
              <li><Link to="/?section=no_advance" className="hover:text-emerald-500 transition-colors">Order without Advance Payment</Link></li>
              <li><Link to="/about" className="hover:text-emerald-500 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-500 transition-colors">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-emerald-500 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-emerald-500 transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/refund" className="hover:text-emerald-500 transition-colors">Refund Policy</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <Link to="/customer-service" className="hover:text-emerald-500 transition-colors">
              <h4 className="text-white font-bold mb-6">Customer Service</h4>
            </Link>
            <ul className="space-y-4 text-sm">
              <li><Link to="/profile" className="hover:text-emerald-500 transition-colors">My Account</Link></li>
              <li><Link to="/cart" className="hover:text-emerald-500 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-emerald-500 transition-colors">Wishlist</Link></li>
              <li><Link to="/track-order" className="hover:text-emerald-500 transition-colors">Order Tracking</Link></li>
              <li><Link to="/faq" className="hover:text-emerald-500 transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold mb-6">Contact Info</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-emerald-500 flex-shrink-0" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-emerald-500 flex-shrink-0" />
                <span>{settings.contact_phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-emerald-500 flex-shrink-0" />
                <span>{settings.contact_email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <p>© {new Date().getFullYear()} {settings.site_name}. All rights reserved.</p>
          <div className="flex gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Bkash_logo.svg/2560px-Bkash_logo.svg.png" alt="bKash" className="h-6 grayscale hover:grayscale-0 transition-all" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png" alt="Nagad" className="h-6 grayscale hover:grayscale-0 transition-all" />
          </div>
        </div>
      </div>
    </footer>
  );
}
