import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ShieldCheck, Truck, Zap, TrendingUp, Star, Award, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
}

const defaultSlides = [
  {
    id: 'd1',
    title: 'Shop Smart with Master Discount Bd',
    subtitle: 'Order Without Advance Payment – 100% Cash on Delivery',
    image: 'https://picsum.photos/seed/gadget1/1200/600',
    link: '/?section=popular',
    type: 'default'
  },
  {
    id: 'd2',
    title: 'Flash Sale is Live!',
    subtitle: 'Up to 20% Discount – Limited Time Offer',
    image: 'https://picsum.photos/seed/flash1/1200/600',
    link: '/?section=flash',
    type: 'default'
  }
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/banners')
      .then(res => res.json())
      .then(data => {
        setBanners(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const displaySlides = banners.length > 0 ? banners : defaultSlides;

  useEffect(() => {
    if (displaySlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % displaySlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [displaySlides.length]);

  const next = () => setCurrent(prev => (prev + 1) % displaySlides.length);
  const prev = () => setCurrent(prev => (prev - 1 + displaySlides.length) % displaySlides.length);

  if (loading) return <div className="h-[450px] md:h-[600px] bg-slate-100 animate-pulse rounded-3xl mx-4 my-6" />;

  return (
    <section className="relative h-[450px] md:h-[600px] overflow-hidden group mx-4 my-6 rounded-3xl shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img 
              src={displaySlides[current].image} 
              alt={displaySlides[current].title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          </div>

          <div className="container mx-auto h-full px-8 md:px-16 flex flex-col justify-center relative z-10">
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="max-w-2xl"
            >
              <motion.h2
                className="text-4xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight"
              >
                {displaySlides[current].title}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-lg md:text-2xl text-slate-200 mb-10 font-medium max-w-xl"
              >
                {displaySlides[current].subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-4"
              >
                <Link
                  to={displaySlides[current].link}
                  className="px-10 py-4 bg-emerald-600 text-white rounded-full font-bold text-lg hover:bg-emerald-700 transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-emerald-900/20"
                >
                  Shop Now
                </Link>
                <div className="flex items-center gap-6 px-6 py-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  <div className="flex items-center gap-2 text-white text-sm font-semibold">
                    <Truck className="text-emerald-400" size={20} />
                    <span>Cash on Delivery</span>
                  </div>
                  <div className="w-px h-4 bg-white/20" />
                  <div className="flex items-center gap-2 text-white text-sm font-semibold">
                    <ShieldCheck className="text-emerald-400" size={20} />
                    <span>Trusted Service</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-10 right-10 pointer-events-none opacity-20">
            <Zap size={200} className="text-white animate-pulse" />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      {displaySlides.length > 1 && (
        <>
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
            {displaySlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrent(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  current === idx ? 'w-12 bg-emerald-500' : 'w-2.5 bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>

          <button
            onClick={prev}
            className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md hover:bg-white/20 p-4 rounded-full text-white shadow-2xl z-20 opacity-0 group-hover:opacity-100 transition-all border border-white/20"
          >
            <ChevronLeft size={28} />
          </button>
          <button
            onClick={next}
            className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md hover:bg-white/20 p-4 rounded-full text-white shadow-2xl z-20 opacity-0 group-hover:opacity-100 transition-all border border-white/20"
          >
            <ChevronRight size={28} />
          </button>
        </>
      )}
    </section>
  );
}
