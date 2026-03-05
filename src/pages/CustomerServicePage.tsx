import React from 'react';
import { motion } from 'motion/react';
import { Headset, MessageSquare, ShieldCheck, Truck, RefreshCcw, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
  { icon: <Truck size={32} />, title: "Order Tracking", desc: "Track your order status in real-time", link: "/track-order" },
  { icon: <RefreshCcw size={32} />, title: "Refund Policy", desc: "Learn about our return and refund process", link: "/refund" },
  { icon: <ShieldCheck size={32} />, title: "Privacy Policy", desc: "How we protect your personal data", link: "/privacy" },
  { icon: <HelpCircle size={32} />, title: "FAQs", desc: "Find answers to common questions", link: "/faq" },
  { icon: <MessageSquare size={32} />, title: "Contact Us", desc: "Get in touch with our support team", link: "/contact" },
  { icon: <Headset size={32} />, title: "Live Support", desc: "Chat with our agents for immediate help", link: "/contact" },
];

export default function CustomerServicePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Customer Service</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          We're here to help you with any questions or concerns you may have. 
          Choose a category below to find the information you need.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {services.map((service, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link 
              to={service.link}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-500 hover:shadow-md transition-all block group text-center"
            >
              <div className="bg-emerald-50 w-16 h-16 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                {service.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{service.title}</h3>
              <p className="text-slate-500 text-sm">{service.desc}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-20 bg-emerald-600 rounded-3xl p-8 md:p-12 text-white text-center max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-4">Still need help?</h2>
        <p className="text-emerald-50 mb-8">Our customer support team is available 24/7 to assist you.</p>
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <a href="tel:+8801700000000" className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold hover:bg-emerald-50 transition-colors">
            Call Us Now
          </a>
          <Link to="/contact" className="bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-800 transition-colors">
            Send an Email
          </Link>
        </div>
      </div>
    </div>
  );
}
