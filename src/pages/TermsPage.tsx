import React from 'react';
import { motion } from 'motion/react';
import { FileText } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function TermsPage() {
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
            <FileText size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Terms & Conditions</h1>
        </div>

        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
          
          <p className="text-slate-600 mb-6">
            By accessing and using <strong>{settings.site_name}</strong>, you agree to comply with and be bound by the following terms and conditions. Please read them carefully.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">1. Use of the Website</h2>
          <p className="text-slate-600 mb-6">
            You must be at least 18 years old or accessing the site under the supervision of a parent or guardian. You agree to use the website for lawful purposes only.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">2. Product Information</h2>
          <p className="text-slate-600 mb-6">
            We strive to provide accurate product descriptions and pricing. However, we do not warrant that product descriptions or other content are error-free. We reserve the right to correct any errors and cancel orders if necessary.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">3. Pricing and Payment</h2>
          <p className="text-slate-600 mb-6">
            All prices are in BDT. We reserve the right to change prices without notice. Payment must be made through our approved payment methods.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">4. Shipping and Delivery</h2>
          <p className="text-slate-600 mb-6">
            Delivery times are estimates and not guaranteed. We are not responsible for delays caused by third-party logistics providers.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">5. Intellectual Property</h2>
          <p className="text-slate-600 mb-6">
            All content on this website, including text, graphics, logos, and images, is the property of {settings.site_name} and is protected by copyright laws.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">6. Limitation of Liability</h2>
          <p className="text-slate-600 mb-6">
            {settings.site_name} shall not be liable for any direct, indirect, incidental, or consequential damages arising from the use of our website or products.
          </p>

          <p className="text-slate-600 mt-8">
            These terms are governed by the laws of Bangladesh. Any disputes shall be subject to the exclusive jurisdiction of the courts in Dhaka.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
