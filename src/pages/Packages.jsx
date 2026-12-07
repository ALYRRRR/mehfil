import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles, HelpCircle, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import { PACKAGES_DATA, FAQS } from '../data/mehfilData';

export default function Packages() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [livePackages, setLivePackages] = useState([]);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    fetch('/api/packages', { signal: ctrl.signal })
      .then((r) => r.json())
      .then((json) => {
        clearTimeout(timer);
        const list = json.data || json.packages || [];
        if (Array.isArray(list) && list.length > 0) {
          const staticNames = new Set(PACKAGES_DATA.map((p) => p.name.toLowerCase().trim()));
          const normalized = list
            .filter((p) => p.isActive !== false && !staticNames.has((p.name || '').toLowerCase().trim()))
            .map((p) => ({
              id: p._id,
              name: p.name,
              tagline: p.tagline || 'Bespoke Curation',
              description: p.description || '',
              priceRange: p.isCustomPricing
                ? 'Custom Curation Upon Consultation'
                : (p.startingPrice ? `Starting from ${p.currency || 'PKR'} ${Number(p.startingPrice).toLocaleString()}` : 'Upon Consultation'),
              guestCapacity: p.maxGuests ? `${p.minGuests || 0} - ${p.maxGuests} Guests` : 'Bespoke Capacity',
              deliverables: Array.isArray(p.features) ? p.features : [],
              popular: !!p.isMostPopular,
            }));
          setLivePackages(normalized);
        }
      })
      .catch(() => {/* silent fallback */});
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, []);

  // Append admin-created packages after the 3 core packages
  const displayPackages = [...PACKAGES_DATA, ...livePackages];

  const comparisonFeatures = [
    { name: 'Initial 3D Spatial Renders & Moodboards', intimate: true, signature: true, royal: true },
    { name: 'Full Floral Architecture & Botanical Arches', intimate: 'Tabletop Only', signature: 'Monumental Stage & Arches', royal: 'Full Estate Botanical Transformation' },
    { name: 'Lighting Scenography & Pin-Spotting', intimate: 'Ambient Candlelight', signature: 'Full Chandeliers & Light Scapes', royal: 'Theatrical Kinetic Lighting' },
    { name: 'Guest Hospitality & Digital RSVP Suite', intimate: false, signature: true, royal: '24/7 VIP Concierge & Chauffeurs' },
    { name: 'Lead Event Director On-Site', intimate: true, signature: true, royal: 'Director + Full Production Command' },
    { name: 'Rehearsal Dinner Coordination', intimate: false, signature: true, royal: '3-Day Multi-Event Program' },
    { name: 'Headlining Musical Artist Rider Management', intimate: false, signature: 'Upon Request', royal: true },
  ];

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
            CURATED TIERS & INVESTMENTS
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-[#252821] font-light tracking-tight"
          >
            Bespoke Event <span className="italic font-normal text-[#52633F]">Packages</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-[15px] text-[#74786D] font-light leading-relaxed"
          >
            Transparent curatorial structures designed to eliminate uncertainty and provide unwavering excellence from initial sketches to the final celebratory toast.
          </motion.p>
        </div>
      </section>

      {/* Packages 3-Col Card Grid */}
      <section className="py-10 md:py-14 lg:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {displayPackages.map((pkg, idx) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
              className={`relative rounded-3xl p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 ${
                pkg.popular
                  ? 'bg-[#FAFAF7] border-2 border-[#A5B59E] shadow-[0_20px_50px_-15px_rgba(165,181,158,0.25)]'
                  : 'bg-white border border-[#E9EDE5] shadow-xs hover:border-[#A5B59E]/60'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#52633F] text-white px-4 py-1 rounded-full text-[10px] tracking-[0.2em] uppercase font-semibold shadow-md">
                  Most Requested
                </div>
              )}

              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-[#A5B59E] block mb-2">
                  {pkg.guestCapacity}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#252821] font-medium mb-1">
                  {pkg.name}
                </h3>
                <p className="text-xs text-[#74786D] italic mb-4 font-serif">
                  {pkg.tagline}
                </p>
                <p className="text-xs text-[#555a50] font-light leading-relaxed mb-6">
                  {pkg.description}
                </p>

                <div className="py-4 border-y border-[#E9EDE5] mb-6">
                  <span className="text-xs text-[#74786D] block">Investment Baseline</span>
                  <span className="font-serif text-2xl font-light text-[#252821]">
                    {pkg.priceRange}
                  </span>
                </div>

                <div className="space-y-3 mb-8">
                  <span className="text-[10px] tracking-[0.16em] uppercase font-semibold text-[#52633F] block">
                    Deliverables & Inclusions:
                  </span>
                  {pkg.deliverables.map((deliv) => (
                    <div key={deliv} className="flex items-start space-x-2.5 text-xs text-[#74786D]">
                      <Check className="w-3.5 h-3.5 text-[#52633F] flex-shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                to={`/plan-event?package=${pkg.id}`}
                className={`w-full inline-flex items-center justify-center py-3.5 rounded-full text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-300 ${
                  pkg.popular
                    ? 'bg-[#52633F] hover:bg-[#303B32] text-white shadow-md'
                    : 'bg-[#FAFAF7] hover:bg-[#A5B59E] text-[#252821] hover:text-white border border-[#E9EDE5]'
                }`}
              >
                <span>Select & Customize</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Comparison Table Section */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7] border-y border-[#E9EDE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#52633F] block mb-2">
              FEATURE MATRIX
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252821] font-light">
              Compare Tier Capabilities
            </h2>
          </div>

          <div className="bg-white rounded-3xl border border-[#E9EDE5] shadow-xs overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E9EDE5] bg-[#F5F5EF]/50">
                  <th className="p-5 text-xs uppercase tracking-wider text-[#252821] font-semibold">
                    Core Capability
                  </th>
                  <th className="p-5 text-xs uppercase tracking-wider text-[#52633F] font-semibold">
                    The Intimate
                  </th>
                  <th className="p-5 text-xs uppercase tracking-wider text-[#52633F] font-semibold">
                    The Signature
                  </th>
                  <th className="p-5 text-xs uppercase tracking-wider text-[#52633F] font-semibold">
                    The Sovereign
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EDE5] text-xs sm:text-sm text-[#74786D]">
                {comparisonFeatures.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAF7] transition-colors">
                    <td className="p-5 font-medium text-[#252821]">{row.name}</td>
                    <td className="p-5">
                      {typeof row.intimate === 'boolean' ? (
                        row.intimate ? <Check className="w-4 h-4 text-[#52633F]" /> : '—'
                      ) : (
                        <span>{row.intimate}</span>
                      )}
                    </td>
                    <td className="p-5">
                      {typeof row.signature === 'boolean' ? (
                        row.signature ? <Check className="w-4 h-4 text-[#52633F]" /> : '—'
                      ) : (
                        <span className="font-medium text-[#252821]">{row.signature}</span>
                      )}
                    </td>
                    <td className="p-5">
                      {typeof row.royal === 'boolean' ? (
                        row.royal ? <Check className="w-4 h-4 text-[#52633F]" /> : '—'
                      ) : (
                        <span className="font-medium text-[#52633F]">{row.royal}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <CtaBanner />
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
