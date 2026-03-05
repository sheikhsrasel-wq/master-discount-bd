import React from 'react';
import { motion } from 'motion/react';
import { RefreshCcw } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function RefundPage() {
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
            <RefreshCcw size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Refund & Return Policy</h1>
        </div>

        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
          
          <p className="text-slate-600 mb-6">
            We want you to be completely satisfied with your purchase from <strong>{settings.site_name}</strong>. If you are not satisfied, we are here to help.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">1. Eligibility for Returns</h2>
          <p className="text-slate-600 mb-4">To be eligible for a return, the following conditions must be met:</p>
          <ul className="list-disc pl-6 space-y-2 text-slate-600 mb-6">
            <li>The item must be returned within 7 days of delivery.</li>
            <li>The item must be unused and in the same condition that you received it.</li>
            <li>The item must be in its original packaging with all tags and labels intact.</li>
            <li>Proof of purchase (invoice or order ID) is required.</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">2. Non-Returnable Items</h2>
          <p className="text-slate-600 mb-4">Certain items are not eligible for return, including:</p>
          <ul className="list-disc pl-6 space-y-2 text-slate-600 mb-6">
            <li>Perishable goods (e.g., food, flowers)</li>
            <li>Personal care items (e.g., innerwear, beauty products)</li>
            <li>Digital products or software</li>
            <li>Items on clearance or final sale</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">3. Refund Process</h2>
          <p className="text-slate-600 mb-6">
            Once we receive and inspect your returned item, we will notify you of the approval or rejection of your refund. If approved, your refund will be processed via your original payment method or as store credit within 7-10 business days.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">4. Shipping Costs</h2>
          <p className="text-slate-600 mb-6">
            You will be responsible for paying your own shipping costs for returning your item. Shipping costs are non-refundable. If you receive a refund, the cost of return shipping will be deducted from your refund.
          </p>

          <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">5. Damaged or Defective Items</h2>
          <p className="text-slate-600 mb-6">
            If you receive a damaged or defective item, please contact us immediately at {settings.contact_phone} or {settings.contact_email} with photos of the damage. We will arrange for a replacement or a full refund.
          </p>

          <p className="text-slate-600 mt-8">
            For any further questions regarding our Refund & Return Policy, please reach out to our customer support team.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
