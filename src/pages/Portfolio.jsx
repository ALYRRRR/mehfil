import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Calendar, Users, Eye, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import LightboxModal from '../components/LightboxModal';
import { PORTFOLIO_ITEMS } from '../data/mehfilData';

export default function Portfolio() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [livePortfolio, setLivePortfolio] = useState([]);
  const [lightboxData, setLightboxData] = useState({
    isOpen: false,
    image: '',
    title: '',
    location: '',
  });

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    fetch('/api/portfolio', { signal: ctrl.signal })
      .then((r) => r.json())
      .then((json) => {
        clearTimeout(timer);
        const list = json.data || json.items || [];
        if (Array.isArray(list) && list.length > 0) setLivePortfolio(list);
      })
      .catch(() => {/* silent fallback */});
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, []);

  // Prefer live CMS data; fall back to static
  const allItems = livePortfolio.length > 0 ? livePortfolio : PORTFOLIO_ITEMS;

  const categories = ['All', 'Weddings', 'Galas', 'Corporate Events', 'Anniversaries', 'Concerts & Shows'];

  const filteredItems =
    selectedCategory === 'All'
      ? allItems
      : allItems.filter((item) => item.category === selectedCategory);

  const openLightbox = (image, title, location) => {
    setLightboxData({
      isOpen: true,
      image,
      title,
      location,
    });
  };

  return (
    <div className="min-h-screen bg-white text-[#252821] font-sans selection:bg-[#A5B59E]/30 selection:text-[#303B32]">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      {/* Hero Header */}
      <section className="pt-14 md:pt-16 lg:pt-20 pb-10 md:pb-12 bg-[#FAFAF7] border-b border-[#E9EDE5] overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs tracking-[0.26em] uppercase font-semibold text-[#52633F] block mb-3"
          >
            THE MEHFIL ARCHIVE
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            A Gallery of Living <span className="italic font-normal text-[#52633F]">Memories</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            Browse our global portfolio of weddings, historic galas, and private celebrations realized across private estates in Lake Como, Paris, London, Kyoto, and Dubai.
          </motion.p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full text-xs tracking-wider uppercase font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#52633F] text-white shadow-md'
                    : 'bg-white text-[#74786D] hover:text-[#252821] border border-[#E9EDE5]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {filteredItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="group flex flex-col justify-between"
            >
              {/* Image Container */}
              <div
                onClick={() => openLightbox(item.image, item.title, item.location)}
                className="relative rounded-3xl overflow-hidden aspect-[16/11] bg-[#F5F5EF] border border-[#E9EDE5] shadow-md hover:shadow-2xl transition-all duration-500 cursor-pointer mb-6"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Inspect Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full text-xs font-semibold text-[#252821] flex items-center space-x-2 shadow-xl">
                    <Eye className="w-4 h-4 text-[#52633F]" />
                    <span>View Archival Photo</span>
                  </div>
                </div>

                {/* Category Badge */}
                <div className="absolute top-5 left-5 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.16em] uppercase font-semibold text-[#52633F]">
                  {item.category}
                </div>

                {/* Floating Bottom Bar */}
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white text-xs">
                  <span className="flex items-center space-x-1.5 drop-shadow">
                    <MapPin className="w-3.5 h-3.5 text-[#A5B59E]" />
                    <span>{item.location}</span>
                  </span>
                  <span className="text-white/80 drop-shadow">{item.guests}</span>
                </div>
              </div>

              {/* Story Narrative */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-[11px] text-[#A5B59E] uppercase tracking-wider font-semibold">
                  <Sparkles className="w-3 h-3" />
                  <span>{item.theme}</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl text-[#252821] font-normal group-hover:text-[#52633F] transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-[#555a50] font-light leading-relaxed">
                  {item.description}
                </p>

                <div className="p-4 rounded-2xl bg-[#FAFAF7] border border-[#E9EDE5] text-xs text-[#74786D] italic font-serif">
                  &ldquo;{item.quote}&rdquo;
                  <span className="block mt-1 font-sans text-[10px] tracking-wider uppercase font-semibold not-italic text-[#52633F]">
                    — {item.curator}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <CtaBanner />
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <LightboxModal
        isOpen={lightboxData.isOpen}
        image={lightboxData.image}
        title={lightboxData.title}
        location={lightboxData.location}
        onClose={() => setLightboxData((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
