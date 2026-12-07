import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles, Calendar, Layers, MapPin } from 'lucide-react';
import { SERVICES_LIST, PORTFOLIO_ITEMS, PACKAGES_DATA, FAQS } from '../data/mehfilData';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setQuery('');
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const cleanQuery = query.toLowerCase().trim();

  const filteredServices = cleanQuery
    ? SERVICES_LIST.filter(
        (s) =>
          s.title.toLowerCase().includes(cleanQuery) ||
          s.subtitle.toLowerCase().includes(cleanQuery) ||
          s.shortDesc.toLowerCase().includes(cleanQuery)
      )
    : [];

  const filteredPortfolio = cleanQuery
    ? PORTFOLIO_ITEMS.filter(
        (p) =>
          p.title.toLowerCase().includes(cleanQuery) ||
          p.location.toLowerCase().includes(cleanQuery) ||
          p.category.toLowerCase().includes(cleanQuery) ||
          p.theme.toLowerCase().includes(cleanQuery)
      )
    : [];

  const filteredPackages = cleanQuery
    ? PACKAGES_DATA.filter(
        (pkg) =>
          pkg.name.toLowerCase().includes(cleanQuery) ||
          pkg.tagline.toLowerCase().includes(cleanQuery) ||
          pkg.description.toLowerCase().includes(cleanQuery)
      )
    : [];

  const totalResults =
    filteredServices.length + filteredPortfolio.length + filteredPackages.length;

  const handleSelect = (url) => {
    onClose();
    navigate(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E9EDE5] overflow-hidden z-10"
          >
            {/* Search Input Bar */}
            <div className="flex items-center px-6 py-4.5 border-b border-[#E9EDE5]">
              <Search className="w-5 h-5 text-[#52633F] mr-3.5" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services, portfolio, packages, or locations (e.g., Weddings, Lake Como, Signature)..."
                className="flex-1 bg-transparent text-sm sm:text-base text-[#252821] placeholder-[#74786D]/60 focus:outline-none font-sans"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="p-1 rounded-full text-[#74786D] hover:text-[#252821] mr-2"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="text-xs tracking-wider uppercase font-semibold text-[#74786D] hover:text-[#252821] px-2 py-1 rounded-lg bg-[#F5F5EF]"
              >
                ESC
              </button>
            </div>

            {/* Content / Results */}
            <div className="max-h-[60vh] overflow-y-auto p-6 space-y-6">
              {!cleanQuery ? (
                <div>
                  <div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#74786D] mb-3 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#A5B59E]" />
                    <span>Popular Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['Weddings', 'Lake Como', 'Signature Mehfil', 'Corporate Galas', 'Paris', 'Bespoke Floral'].map(
                      (tag) => (
                        <button
                          key={tag}
                          onClick={() => setQuery(tag)}
                          className="text-xs bg-[#FAFAF7] hover:bg-[#E9EDE5] text-[#252821] px-3.5 py-1.5 rounded-full border border-[#E9EDE5] transition-colors"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#F5F5EF] flex items-center justify-between text-xs text-[#74786D]">
                    <span>Need immediate assistance?</span>
                    <button
                      onClick={() => handleSelect('/plan-event')}
                      className="text-[#52633F] font-semibold hover:underline flex items-center"
                    >
                      <span>Inquire for an Event</span>
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                </div>
              ) : totalResults === 0 ? (
                <div className="text-center py-10">
                  <p className="font-serif text-xl text-[#252821] mb-1">
                    No results found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-[#74786D] max-w-sm mx-auto mb-4">
                    We specialize in tailored experiences. Feel free to reach out to our concierge for custom inquiries.
                  </p>
                  <button
                    onClick={() => handleSelect('/contact')}
                    className="inline-flex items-center text-xs tracking-wider uppercase font-semibold text-[#52633F] hover:underline"
                  >
                    Contact Private Concierge →
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Services */}
                  {filteredServices.length > 0 && (
                    <div>
                      <h4 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#52633F] mb-2.5">
                        Services ({filteredServices.length})
                      </h4>
                      <div className="space-y-1.5">
                        {filteredServices.map((svc) => (
                          <div
                            key={svc.slug}
                            onClick={() => handleSelect(`/services/${svc.slug}`)}
                            className="group flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAFAF7] border border-transparent hover:border-[#E9EDE5] cursor-pointer transition-all"
                          >
                            <div className="flex items-center space-x-3">
                              <img
                                src={svc.image}
                                alt={svc.title}
                                className="w-11 h-11 rounded-xl object-cover"
                              />
                              <div>
                                <p className="font-serif text-base text-[#252821] group-hover:text-[#52633F]">
                                  {svc.title}
                                </p>
                                <p className="text-xs text-[#74786D]">{svc.subtitle}</p>
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#A5B59E] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Portfolio */}
                  {filteredPortfolio.length > 0 && (
                    <div>
                      <h4 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#52633F] mb-2.5">
                        Portfolio Works ({filteredPortfolio.length})
                      </h4>
                      <div className="space-y-1.5">
                        {filteredPortfolio.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleSelect(`/portfolio`)}
                            className="group flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAFAF7] border border-transparent hover:border-[#E9EDE5] cursor-pointer transition-all"
                          >
                            <div className="flex items-center space-x-3">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-11 h-11 rounded-xl object-cover"
                              />
                              <div>
                                <p className="font-serif text-base text-[#252821] group-hover:text-[#52633F]">
                                  {item.title}
                                </p>
                                <p className="text-xs text-[#74786D] flex items-center space-x-1">
                                  <MapPin className="w-3 h-3 text-[#A5B59E]" />
                                  <span>{item.location} • {item.category}</span>
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#A5B59E] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Packages */}
                  {filteredPackages.length > 0 && (
                    <div>
                      <h4 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#52633F] mb-2.5">
                        Curated Packages ({filteredPackages.length})
                      </h4>
                      <div className="space-y-1.5">
                        {filteredPackages.map((pkg) => (
                          <div
                            key={pkg.id}
                            onClick={() => handleSelect(`/packages`)}
                            className="group flex items-center justify-between p-3 rounded-2xl hover:bg-[#FAFAF7] border border-transparent hover:border-[#E9EDE5] cursor-pointer transition-all"
                          >
                            <div>
                              <p className="font-serif text-base text-[#252821] group-hover:text-[#52633F]">
                                {pkg.name}
                              </p>
                              <p className="text-xs text-[#74786D]">{pkg.tagline} • {pkg.priceRange}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#A5B59E] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
