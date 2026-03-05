import React from 'react';
import { motion } from 'motion/react';
import { Info } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function AboutPage() {
  const { settings } = useSettings();

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-8 md:p-12"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
            <Info size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">About Us</h1>
        </div>

        <div className="prose prose-slate max-w-none">
          <p className="text-lg text-slate-600 mb-6">
            Welcome to <strong>{settings.site_name}</strong>, your premier destination for high-quality products and unbeatable deals in Bangladesh.
          </p>
          
          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">Our Mission</h2>
          <p className="text-slate-600 mb-6">
            Our mission is to provide our customers with the best shopping experience by offering a wide range of products, competitive prices, and exceptional customer service. We believe in transparency, quality, and customer satisfaction above all else.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">Why Choose Us?</h2>
          <ul className="list-disc pl-6 space-y-2 text-slate-600 mb-6">
            <li><strong>Quality Assurance:</strong> We handpick every product to ensure it meets our high standards.</li>
            <li><strong>Fast Delivery:</strong> We work with the best logistics partners to get your orders to you as quickly as possible.</li>
            <li><strong>Secure Payments:</strong> Your security is our priority. We offer multiple secure payment options.</li>
            <li><strong>Customer Support:</strong> Our dedicated team is always here to help you with any questions or concerns.</li>
          </ul>

          <p className="text-slate-600 mt-8">
            Thank you for choosing {settings.site_name}. We look forward to serving you!
          </p>
        </div>
      </motion.div>
    </div>
  );
}
