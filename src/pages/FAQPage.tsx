import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "How do I place an order?",
    answer: "To place an order, browse our products, add your desired items to the cart, and proceed to checkout. You'll need to provide your shipping information and choose a payment method."
  },
  {
    question: "What are the delivery charges?",
    answer: "Delivery charges vary based on your location and the weight of the items. You can see the exact delivery charge at the checkout page before confirming your order."
  },
  {
    question: "How long does delivery take?",
    answer: "Typically, delivery within Dhaka takes 1-2 business days, and outside Dhaka takes 3-5 business days."
  },
  {
    question: "Can I return a product?",
    answer: "Yes, we have a 7-day return policy for most items. Please refer to our Refund Policy page for more details on eligibility and the process."
  },
  {
    question: "How can I track my order?",
    answer: "Once your order is shipped, you'll receive a tracking number via SMS. You can also track your order on our 'Order Tracking' page using your order ID."
  },
  {
    question: "Do you offer cash on delivery?",
    answer: "Yes, we offer cash on delivery for most locations in Bangladesh. Some high-value items may require a partial advance payment."
  }
];

export default function FAQPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-6">
            <HelpCircle size={32} />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h1>
          <p className="text-slate-600">Find answers to common questions about our services.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm"
            >
              <button 
                onClick={() => setActiveIndex(activeIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <span className="font-bold text-slate-800">{faq.question}</span>
                <ChevronDown 
                  size={20} 
                  className={`text-slate-400 transition-transform duration-300 ${activeIndex === index ? 'rotate-180' : ''}`} 
                />
              </button>
              <AnimatePresence>
                {activeIndex === index && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-slate-600 leading-relaxed border-t border-slate-50 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
