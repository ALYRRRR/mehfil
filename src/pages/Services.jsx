import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Check, Clock, Users, ArrowUpRight, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import { SERVICES_LIST } from '../data/mehfilData';

export default function Services() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [liveServices, setLiveServices]     = useState([]);
  const [loadingLive, setLoadingLive]       = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    fetch('/api/services', { signal: ctrl.signal })
      .then((r) => r.json())
      .then((json) => {
        clearTimeout(timer);
        const list = json.data || json.services || [];
        if (Array.isArray(list) && list.length > 0) setLiveServices(list);
      })
      .catch(() => {/* silent — fall back to static data */})
      .finally(() => setLoadingLive(false));
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, []);

  // Prefer live CMS data; fall back to static
  const allServices = liveServices.length > 0 ? liveServices : SERVICES_LIST;

  const filterCategories = ['All', 'Weddings', 'Private Celebrations', 'Corporate & Galas'];

  const getFilteredServices = () => {
    if (selectedFilter === 'All') return allServices;
    if (selectedFilter === 'Weddings') return allServices.filter((s) => s.id === 'weddings' || s.slug === 'weddings' || s.category === 'Weddings');
    if (selectedFilter === 'Private Celebrations')
      return allServices.filter((s) => ['birthdays','anniversaries'].includes(s.id || s.slug) || s.category === 'Private Celebrations');
    if (selectedFilter === 'Corporate & Galas')
      return allServices.filter((s) => ['corporate-events','concerts-shows'].includes(s.id || s.slug) || s.category === 'Corporate & Galas');
    return allServices;
  };

  const filtered = getFilteredServices();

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
            OUR SERVICES & OFFERINGS
          </motion.span>
          
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            Curating Extraordinary <span className="italic font-normal text-[#52633F]">Occasions</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            From destination wedding retreats framed by Italian lakes to prestigious corporate galas in historic capitals, discover our bespoke disciplines of celebration.
          </motion.p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-8">
            {filterCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                className={`px-5 py-2 rounded-full text-xs tracking-wider uppercase font-medium transition-all ${
                  selectedFilter === cat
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

      {/* Services Grid Detailed */}
      <section className="py-10 md:py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-12 md:space-y-16 lg:space-y-20">
          {filtered.map((svc, index) => {
            const isReversed = index % 2 === 1;
            return (
              <motion.div
                key={svc.slug}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center ${
                  isReversed ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Image Col */}
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E9EDE5] group">
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="w-full aspect-[4/3] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    
                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white text-xs">
                      <span className="bg-white/80 backdrop-blur-md text-[#252821] px-3.5 py-1.5 rounded-full font-medium">
                        {svc.guestCapacity}
                      </span>
                      <span className="text-white/90 drop-shadow">
                        {svc.typicalTimeline}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content Col */}
                <div className={`lg:col-span-6 space-y-6 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}>
                  <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block">
                    0{index + 1} • {svc.subtitle}
                  </span>

                  <h2 className="font-serif text-[22px] md:text-[26px] lg:text-[30px] text-[#252821] font-light">
                    {svc.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#555a50] font-light leading-relaxed">
                    {svc.overview}
                  </p>

                  <div className="space-y-2.5 pt-2 border-t border-[#E9EDE5]">
                    <span className="text-[11px] tracking-[0.16em] uppercase font-semibold text-[#303B32] block mb-2">
                      Key Curatorial Elements:
                    </span>
                    {svc.features.map((feat) => (
                      <div key={feat} className="flex items-start space-x-2.5 text-xs sm:text-sm text-[#74786D]">
                        <Check className="w-3.5 h-3.5 text-[#52633F] flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex items-center space-x-4">
                    <Link
                      to={`/services/${svc.slug}`}
                      className="inline-flex items-center justify-center bg-[#52633F] hover:bg-[#303B32] text-white px-7 py-3 rounded-full text-xs font-semibold tracking-wider uppercase transition-all shadow-md group"
                    >
                      <span>Explore In Detail</span>
                      <ArrowRight className="ml-2 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <Link
                      to={`/plan-event?service=${svc.slug}`}
                      className="inline-flex items-center justify-center bg-[#FAFAF7] hover:bg-[#E9EDE5] text-[#252821] px-6 py-3 rounded-full text-xs font-semibold tracking-wider uppercase transition-all border border-[#E9EDE5]"
                    >
                      <span>Inquire Now</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <CtaBanner />
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
