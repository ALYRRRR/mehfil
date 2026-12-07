import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_INFO, SERVICES_LIST } from '../data/mehfilData';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubscribed(true);
      setEmail('');
    }, 800);
  };

  return (
    <footer className="bg-[#FAFAF7] border-t border-[#E9EDE5] text-[#252821] pt-10 sm:pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Tier: Brand Editorial & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#E9EDE5]">

          {/* Brand Col */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-block group">
              {/* Brand lockup — MEHFIL perfectly centred over tagline */}
              <span style={{
                display: 'inline-flex', flexDirection: 'column',
                alignItems: 'center', textDecoration: 'none',
              }}>
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.22em] font-light text-[#252821] group-hover:text-[#52633F] transition-colors" style={{ textAlign: 'center', letterSpacing: '6px' }}>
                  MEHFIL
                </span>
                <span className="text-[10px] font-medium text-[#74786D] uppercase" style={{ letterSpacing: '3.5px', marginTop: '4px', textAlign: 'center' }}>
                  BEYOND THE ORDINARY
                </span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-[#74786D] max-w-md font-light">
              Crafting international luxury celebrations that transcend the ordinary. Specializing in timeless botanical scenography, bespoke architecture, and seamless event orchestration across the globe.
            </p>

            <div className="flex items-center space-x-3 pt-2">
              <span className="text-xs tracking-[0.16em] uppercase font-semibold text-[#52633F]">
                Flagship Studios:
              </span>
              <span className="text-xs text-[#74786D]">London • Dubai • New York</span>
            </div>
          </div>

          {/* Nav Cols */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">

            {/* Services */}
            <div>
              <h4 className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#252821] mb-4">
                Services
              </h4>
              <ul className="space-y-2.5">
                {SERVICES_LIST.map((s) => (
                  <li key={s.slug}>
                    <Link
                      to={`/services/${s.slug}`}
                      className="text-xs text-[#74786D] hover:text-[#52633F] transition-colors"
                    >
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigate */}
            <div>
              <h4 className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#252821] mb-4">
                Navigate
              </h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Portfolio',   path: '/portfolio' },
                  { label: 'Packages',   path: '/packages' },
                  { label: 'About Us',   path: '/about' },
                  { label: 'Contact',    path: '/contact' },
                  { label: 'Plan Event', path: '/plan-event' },
                ].map(({ label, path }) => (
                  <li key={path}>
                    <Link to={path} className="text-xs text-[#74786D] hover:text-[#52633F] transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#252821] mb-4">
                Contact
              </h4>
              <ul className="space-y-3">
                {BRAND_INFO.locations.slice(0, 2).map((loc) => (
                  <li key={loc.city} className="flex items-start gap-2">
                    <MapPin size={12} className="mt-0.5 text-[#52633F] shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-[#252821]">{loc.city}</p>
                      <p className="text-[11px] text-[#74786D] leading-relaxed">{loc.address}</p>
                    </div>
                  </li>
                ))}
                <li className="flex items-center gap-2">
                  <Mail size={12} className="text-[#52633F] shrink-0" />
                  <a href={`mailto:${BRAND_INFO.email}`} className="text-xs text-[#74786D] hover:text-[#52633F] transition-colors">
                    {BRAND_INFO.email}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={12} className="text-[#52633F] shrink-0" />
                  <a href={`tel:${BRAND_INFO.phone}`} className="text-xs text-[#74786D] hover:text-[#52633F] transition-colors">{BRAND_INFO.phone}</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="py-10 border-b border-[#E9EDE5]">
          <div className="max-w-xl">
            <h4 className="text-sm font-semibold tracking-[0.1em] text-[#252821] mb-1">
              Private Atelier Newsletter
            </h4>
            <p className="text-xs text-[#74786D] mb-4">
              Curated insights on luxury event design, behind-the-scenes from our ateliers, and exclusive early access to Mehfil showcases.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm text-[#52633F]">
                <Check size={14} />
                <span>You're subscribed. We'll be in touch.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 text-xs px-4 py-2.5 border border-[#E9EDE5] rounded-lg bg-white focus:outline-none focus:border-[#52633F] text-[#252821] placeholder:text-[#A5B59E]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-[#303B24] text-[#FAFAF7] text-xs rounded-lg hover:bg-[#252821] transition-colors disabled:opacity-60"
                >
                  {submitting ? '...' : (
                    <>
                      Subscribe <ArrowRight size={12} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Social Links */}
        <div className="py-8 border-b border-[#E9EDE5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#74786D] tracking-[0.08em]">Follow our journey</p>
            <div className="flex items-center gap-3">
              {BRAND_INFO.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white border border-[#E9EDE5] flex items-center justify-center text-[#52633F] hover:bg-[#A5B59E] hover:text-white transition-colors text-xs font-medium"
                  aria-label={s.name}
                  title={s.handle}
                >
                  {s.name[0]}
                </a>
              ))}
              <a
                href={`mailto:${BRAND_INFO.email}`}
                className="w-8 h-8 rounded-full bg-white border border-[#E9EDE5] flex items-center justify-center text-[#52633F] hover:bg-[#A5B59E] hover:text-white transition-colors"
                aria-label="Email"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom: Copyright + ALYR */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#74786D] gap-4">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <p>© {new Date().getFullYear()} MEHFIL Events Ltd. All Rights Reserved.</p>
            <span className="hidden sm:inline text-[#E9EDE5]">·</span>
            <span className="tracking-[0.14em] text-[#A5B59E] font-medium">A PROJECT BY ALYR</span>
          </div>
          <div className="flex items-center space-x-6 text-[11px]">
            <Link to="/contact" className="hover:text-[#252821] transition-colors">Privacy Policy</Link>
            <Link to="/contact" className="hover:text-[#252821] transition-colors">Terms of Engagement</Link>
            <Link to="/contact" className="hover:text-[#252821] transition-colors">Concierge Access</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
