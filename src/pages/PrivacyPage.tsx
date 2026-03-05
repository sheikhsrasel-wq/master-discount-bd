import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function PrivacyPage() {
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
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        </div>

        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
          
          <p className="text-slate-600 mb-6">
            At <strong>{settings.site_name}</strong>, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you visit our website or make a purchase.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">1. Information We Collect</h2>
          <p className="text-slate-600 mb-4">We collect information you provide directly to us, such as:</p>
          <ul className="list-disc pl-6 space-y-2 text-slate-600 mb-6">
            <li>Name, email address, and phone number</li>
            <li>Shipping and billing address</li>
            <li>Payment information</li>
            <li>Order history and preferences</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">2. How We Use Your Information</h2>
          <p className="text-slate-600 mb-4">We use your information to:</p>
          <ul className="list-disc pl-6 space-y-2 text-slate-600 mb-6">
            <li>Process and fulfill your orders</li>
            <li>Communicate with you about your orders and promotions</li>
            <li>Improve our website and customer service</li>
            <li>Prevent fraud and ensure security</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">3. Information Sharing</h2>
          <p className="text-slate-600 mb-6">
            We do not sell your personal information to third parties. We may share your information with service providers who help us with business operations, such as delivery partners and payment processors.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">4. Your Rights</h2>
          <p className="text-slate-600 mb-6">
            You have the right to access, correct, or delete your personal information. You can manage your account settings or contact us for assistance.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">5. Security</h2>
          <p className="text-slate-600 mb-6">
            We implement industry-standard security measures to protect your data. However, no method of transmission over the internet is 100% secure.
          </p>

          <p className="text-slate-600 mt-8">
            If you have any questions about our Privacy Policy, please contact us at {settings.contact_email}.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
