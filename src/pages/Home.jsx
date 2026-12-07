import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, Play, Sparkles,
  Check, ChevronDown, Eye, Calendar,
  TrendingUp, Shield, Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProcessSection from '../components/ProcessSection';
import CtaBanner from '../components/CtaBanner';
import SearchModal from '../components/SearchModal';
import StoryModal from '../components/StoryModal';
import LightboxModal from '../components/LightboxModal';
import {
  SERVICES_LIST,
  PORTFOLIO_ITEMS,
  PACKAGES_DATA,
  FAQS,
} from '../data/mehfilData';

/* ── Feature Strip Icons ───────────────────────────────────────── */
const FeatureIcons = {
  arch: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 21h18M5 21V10a7 7 0 0114 0v11"/>
      <path d="M9 21v-6a3 3 0 016 0v6"/>
    </svg>
  ),
  palette: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10"/>
      <circle cx="8" cy="10" r="1.5" fill="currentColor"/>
      <circle cx="12" cy="7" r="1.5" fill="currentColor"/>
      <circle cx="16" cy="10" r="1.5" fill="currentColor"/>
      <path d="M12 17c1.5 0 2.5-1 2.5-2.5S13.5 12 12 12"/>
    </svg>
  ),
  shield: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2l8 3v6c0 5-4 9-8 11C8 20 4 16 4 11V5l8-3z"/>
    </svg>
  ),
  bolt: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M13 2L4 14h8l-1 8 9-12h-8l1-8z"/>
    </svg>
  ),
};

const FEATURES = [
  { num: '01', label: 'Bespoke Architecture', desc: 'Every venue transformed into a living canvas', icon: 'arch' },
  { num: '02', label: 'Editorial Aesthetics', desc: 'Curated palettes with couture precision', icon: 'palette' },
  { num: '03', label: 'Discreet Specialists', desc: 'Private atelier-level concierge service', icon: 'shield' },
  { num: '04', label: 'Zero Friction', desc: 'Flawless execution from first call to last dance', icon: 'bolt' },
];

/* ── Helper: Section Label ─────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <span style={{
      fontFamily: '"Inter", sans-serif', fontSize: '11px', fontWeight: 600,
      letterSpacing: '2.5px', color: 'var(--olive-muted)', textTransform: 'uppercase',
      display: 'block', marginBottom: '10px',
    }}>
      {children}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════════════ */
export default function Home() {
  const [searchOpen, setSearchOpen]   = useState(false);
  const [storyOpen, setStoryOpen]     = useState(false);
  const [openFaq, setOpenFaq]         = useState(0);
  const [lightboxData, setLightboxData] = useState({ isOpen: false, image: '', title: '', location: '' });
  const [liveDeals, setLiveDeals]     = useState([]);
  const [livePackages, setLivePackages] = useState([]);

  // Fetch live deals from backend (homepage-only deals)
  useEffect(() => {
    fetch('/api/deals/homepage')
      .then((r) => r.json())
      .then((json) => { if (json.success && json.data?.length > 0) setLiveDeals(json.data); })
      .catch(() => {}); // silent fail — deals section hidden if none

    fetch('/api/packages')
      .then((r) => r.json())
      .then((json) => {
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
      .catch(() => {});
  }, []);

  const allPackages = [...PACKAGES_DATA, ...livePackages];

  const openLightbox = (image, title, location) =>
    setLightboxData({ isOpen: true, image, title, location });
  const closeLightbox = () =>
    setLightboxData((prev) => ({ ...prev, isOpen: false }));

  return (
    <div style={{ minHeight: '100vh', background: 'var(--pearl)', color: 'var(--text)', overflowX: 'clip', maxWidth: '100%' }}>

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      {/* ════════════════════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════════════════════ */}
      <section className="hero-section">
        {/* Full-bleed luxury wedding photograph */}
        <img
          className="hero-image"
          src="/images/hero-wedding.png"
          alt="Luxurious Sage and Gold Wedding Venue — Mehfil Events"
        />

        {/* Horizontal fade (left solid → right transparent) */}
        <div className="hero-gradient-h" />

        {/* Vertical fade (bottom) */}
        <div className="hero-gradient-v" />

        {/* Upper botanical decoration */}
        <img src="/images/grass1.png" alt="" aria-hidden="true" style={{ position:'absolute', top:0, left:0, width:'340px', maxWidth:'38vw', pointerEvents:'none', zIndex:1, objectFit:'contain', objectPosition:'top left' }} />
        {/* Bottom botanical decoration */}
        <img src="/images/grass2.png" alt="" aria-hidden="true" style={{ position:'absolute', bottom:0, left:0, width:'300px', maxWidth:'34vw', pointerEvents:'none', zIndex:1, objectFit:'contain', objectPosition:'bottom left' }} />

        {/* Hero text content */}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '580px' }}>

          {/* Eyebrow label */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .5 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(250,247,242,.85)', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(197,166,107,.4)',
              borderRadius: '999px', padding: '7px 16px',
              marginBottom: '24px',
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
            <span style={{
              fontFamily: '"Inter", sans-serif', fontSize: '10px', fontWeight: 600,
              letterSpacing: '2px', color: 'var(--olive-muted)', textTransform: 'uppercase',
            }}>
              Luxury Event Management &amp; Planning
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .7, delay: .1, ease: [.16, 1, .3, 1] }}
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 'clamp(32px, 5vw, 58px)',
              fontWeight: 400,
              color: 'var(--heading)',
              lineHeight: 1.1,
              letterSpacing: '-.01em',
              marginBottom: '18px',
            }}
          >
            Extraordinary Events,{' '}
            <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)', fontWeight: 500 }}>
              Beautifully
            </span>{' '}
            Curated.
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .6, delay: .2 }}
            style={{
              fontFamily: '"Inter", sans-serif', fontSize: '15px', fontWeight: 400,
              color: 'var(--muted)', lineHeight: 1.65,
              maxWidth: '440px', marginBottom: '32px',
            }}
          >
            From intimate gatherings to grand celebrations, Mehfil turns your vision into unforgettable experiences.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .6, delay: .3 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}
          >
            <Link to="/plan-event" className="btn btn-primary" id="hero-plan-btn">
              <Calendar size={16} />
              Plan Your Event
            </Link>

            <button
              className="btn btn-secondary"
              id="hero-story-btn"
              onClick={() => setStoryOpen(true)}
            >
              <span style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: 'rgba(197,166,107,.2)', display: 'grid', placeItems: 'center',
                flexShrink: 0,
              }}>
                <Play size={11} style={{ marginLeft: '1px', fill: 'var(--gold)', color: 'var(--gold)' }} />
              </span>
              Watch Our Story
            </button>
          </motion.div>

          {/* Hero trust notes */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: .55 }}
            style={{
              marginTop: '32px', paddingTop: '20px',
              borderTop: '1px solid rgba(197,166,107,.25)',
              display: 'flex', flexWrap: 'wrap', gap: '20px',
              fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)',
            }}
          >
            {['Bespoke Architecture', 'Private Atelier Curation', '12+ Years of Mastery'].map((note) => (
              <span key={note} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--champagne)', flexShrink: 0 }} />
                {note}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FEATURE STRIP
      ════════════════════════════════════════════════════════ */}
      <div className="feature-strip" style={{ zIndex: 10 }}>
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.num}
            className="feature"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: .5, delay: i * .1 }}
          >
            <div className="f-icon">{FeatureIcons[f.icon]}</div>
            <div>
              <span className="f-num">{f.num}</span>
              <div className="f-label">{f.label}</div>
              <div className="f-script">{f.desc}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════
          OUR SERVICES
      ════════════════════════════════════════════════════════ */}
      <section style={{ padding: '90px 5%', background: 'var(--pearl)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '52px', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <SectionLabel>Our Services</SectionLabel>
              <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(26px, 3.5vw, 40px)', fontWeight: 400, color: 'var(--heading)', lineHeight: 1.1, margin: 0 }}>
                Events We <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)' }}>Create</span>
              </h2>
            </div>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'var(--muted)', maxWidth: '380px', lineHeight: 1.6, margin: 0 }}>
              Each gathering is treated as a distinctive work of art, curated with botanical grace.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {SERVICES_LIST.map((service, index) => (
              <motion.div
                key={service.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: .5, delay: index * .08 }}
              >
                <Link
                  to={`/services/${service.slug}`}
                  style={{
                    display: 'block', position: 'relative', borderRadius: '20px',
                    overflow: 'hidden', aspectRatio: '4/5',
                    background: 'var(--ivory)',
                    border: '1px solid var(--border)',
                    textDecoration: 'none',
                  }}
                  className="card-luxury"
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .6s ease' }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(23,25,20,.85) 0%, rgba(23,25,20,.3) 45%, transparent 70%)' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px' }}>
                    <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '9px', letterSpacing: '2px', color: 'rgba(227,220,208,.8)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                      {String(index + 1).padStart(2, '0')} · Mehfil
                    </span>
                    <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', fontWeight: 500, color: '#fff', margin: 0 }}>
                      {service.title}
                    </h3>
                  </div>
                  <div style={{
                    position: 'absolute', top: '16px', right: '16px',
                    width: '34px', height: '34px', borderRadius: '50%',
                    background: 'rgba(250,247,242,.9)', display: 'grid', placeItems: 'center',
                    color: 'var(--olive-dark)',
                  }}>
                    <ArrowUpRight size={14} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div style={{ marginTop: '44px', textAlign: 'center' }}>
            <Link to="/services" className="btn btn-primary" id="services-view-all-btn">
              Explore All Services <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FEATURED PORTFOLIO
      ════════════════════════════════════════════════════════ */}
      <section style={{ padding: '90px 5%', background: 'var(--ivory)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>

          {/* Images */}
          <div style={{ position: 'relative' }}>
            <motion.div
              initial={{ opacity: 0, scale: .97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: .7 }}
              style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer', position: 'relative' }}
              onClick={() => openLightbox('/images/portfolio-featured.png', 'Elegant Sage and Gold Gala Banquet', 'Lake Como, Italy')}
            >
              <img src="/images/portfolio-featured.png" alt="Featured Portfolio" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: '16px', left: '16px', background: 'rgba(250,247,242,.9)', backdropFilter: 'blur(8px)', padding: '10px 16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', fontWeight: 600, color: 'var(--heading)' }}>Lake Como Estate Gala</div>
                <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', color: 'var(--muted)' }}>Architectural Sage Scenography</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: .7, delay: .2 }}
              style={{
                position: 'absolute', bottom: '-24px', right: '16px',
                width: '40%', borderRadius: '16px', overflow: 'hidden',
                border: '3px solid var(--pearl)', cursor: 'pointer',
                boxShadow: '0 20px 40px rgba(72,59,35,.2)',
              }}
              onClick={() => openLightbox('/images/portfolio-detail.png', 'Romantic Wedding Reception', 'Private Villa, Lake Como')}
            >
              <img src="/images/portfolio-detail.png" alt="Portfolio detail" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
            </motion.div>
          </div>

          {/* Text */}
          <div>
            <SectionLabel>Featured Work</SectionLabel>
            <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(26px, 3vw, 42px)', fontWeight: 400, color: 'var(--heading)', marginBottom: '16px', lineHeight: 1.1 }}>
              A Glimpse of Our{' '}
              <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)' }}>Mehfil</span>
            </h2>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '24px' }}>
              Every celebration we curate is conceived as a harmonious living canvas. In this private Italian lakefront gala, we fused classical stonework with cascading white flora, seeded eucalyptus garlands, and candlelight across mirror-topped banquet tables.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '32px' }}>
              {[
                'Bespoke architectural botanical arches and ceiling canopy',
                'Seeded eucalyptus and imported Dutch white garden roses',
                'Acoustically balanced live strings and ambient illumination',
                'Discrete five-star guest hospitality and private concierge',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'rgba(197,166,107,.15)', border: '1px solid rgba(197,166,107,.35)', display: 'grid', placeItems: 'center', flexShrink: 0, color: 'var(--gold)' }}>
                    <Check size={11} />
                  </span>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.5 }}>{item}</span>
                </div>
              ))}
            </div>

            <Link to="/portfolio" className="btn btn-primary" id="portfolio-view-btn">
              View Portfolio <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          OUR PROCESS
      ════════════════════════════════════════════════════════ */}
      <ProcessSection />

      {/* ══════════════════════════════════════════════════════════
          LIVE DEALS  — only rendered when backend has active deals
      ══════════════════════════════════════════════════════════ */}
      {liveDeals.length > 0 && (
        <section style={{ padding: '72px 5%', background: 'linear-gradient(135deg, #2C3418 0%, #3D4A20 50%, #2C3418 100%)' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', fontWeight: 600, letterSpacing: '2.5px', color: 'rgba(197,166,107,.7)', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>Exclusive Offers</span>
              <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(24px, 3vw, 38px)', fontWeight: 400, color: '#FAFAF7', margin: '0 0 12px' }}>
                Current <span style={{ fontStyle: 'italic', color: 'var(--gold)' }}>Deals</span>
              </h2>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'rgba(255,255,255,.55)', maxWidth: '400px', margin: '0 auto', lineHeight: 1.6 }}>
                Limited-time promotions curated exclusively for MEHFIL clients.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {liveDeals.map((deal) => (
                <div key={deal._id} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(197,166,107,.25)', borderRadius: '20px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '12px', backdropFilter: 'blur(8px)' }}>
                  {deal.badge && (
                    <span style={{ display: 'inline-block', background: 'var(--gold)', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px', letterSpacing: '.5px', width: 'fit-content' }}>{deal.badge}</span>
                  )}
                  <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 600, color: '#FAFAF7', margin: 0 }}>{deal.title}</h3>
                  {deal.description && <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'rgba(255,255,255,.55)', margin: 0, lineHeight: 1.6 }}>{deal.description}</p>}
                  <div style={{ marginTop: 'auto' }}>
                    <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 700, color: 'var(--gold)' }}>
                      {deal.discountType === 'percent' ? `${deal.discountValue}% OFF` : `₨ ${Number(deal.discountValue).toLocaleString()} OFF`}
                    </span>
                  </div>
                  {deal.validUntil && (
                    <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'rgba(255,255,255,.4)', margin: 0 }}>
                      Valid until {new Date(deal.validUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                  <a href="/plan-event" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff', fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, textDecoration: 'none', marginTop: '4px' }}>
                    {deal.ctaText || 'Book Now'} →
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════
          PACKAGES
      ════════════════════════════════════════════════════════ */}
      <section style={{ padding: '90px 5%', background: 'var(--pearl)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>

          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <SectionLabel>Curated Tiers</SectionLabel>
            <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(26px, 3.5vw, 42px)', fontWeight: 400, color: 'var(--heading)', margin: '0 0 12px' }}>
              Event <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)' }}>Packages</span>
            </h2>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'var(--muted)', maxWidth: '440px', margin: '0 auto', lineHeight: 1.6 }}>
              Clear curatorial frameworks tailored to intimate dinners, signature galas, and grand destination affairs.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {allPackages.map((pkg, idx) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: .5, delay: idx * .12 }}
                style={{
                  position: 'relative',
                  background: pkg.popular
                    ? 'linear-gradient(145deg,#FCFAF6 0%,#F3EDE4 100%)'
                    : 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
                  border: pkg.popular ? '1.5px solid var(--champagne)' : '1px solid var(--border)',
                  borderRadius: '20px',
                  padding: '32px',
                  display: 'flex', flexDirection: 'column', gap: '0',
                  boxShadow: pkg.popular
                    ? '0 8px 24px rgba(197,166,107,.18), 0 2px 6px rgba(72,59,35,.06)'
                    : 'var(--shadow-card)',
                }}
              >
                {pkg.popular && (
                  <div style={{
                    position: 'absolute', top: '-13px', left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--grad-primary)', color: '#fff',
                    padding: '4px 18px', borderRadius: '999px',
                    fontFamily: '"Inter", sans-serif', fontSize: '9px', fontWeight: 600,
                    letterSpacing: '1.5px', textTransform: 'uppercase',
                    boxShadow: '0 4px 12px rgba(52,59,22,.2)', whiteSpace: 'nowrap',
                  }}>
                    Signature Favorite
                  </div>
                )}

                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                    {pkg.guestCapacity}
                  </span>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '28px', fontWeight: 500, color: 'var(--heading)', margin: '0 0 4px' }}>
                    {pkg.name}
                  </h3>
                  <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '14px', fontStyle: 'italic', color: 'var(--muted)', margin: '0 0 12px' }}>
                    {pkg.tagline}
                  </p>
                  <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '20px' }}>
                    {pkg.description}
                  </p>

                  <div style={{ padding: '14px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', marginBottom: '20px' }}>
                    <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', display: 'block' }}>Investment</span>
                    <span style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '22px', fontWeight: 400, color: 'var(--heading)' }}>
                      {pkg.priceRange}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '28px' }}>
                    <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--olive-medium)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                      Inclusions:
                    </span>
                    {pkg.deliverables.slice(0, 5).map((d) => (
                      <div key={d} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <span style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'rgba(197,166,107,.12)', border: '1px solid rgba(197,166,107,.3)', display: 'grid', placeItems: 'center', flexShrink: 0, color: 'var(--gold)', marginTop: '1px' }}>
                          <Check size={9} />
                        </span>
                        <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5 }}>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/plan-event?package=${pkg.id}`}
                  className={pkg.popular ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ width: '100%', justifyContent: 'center' }}
                  id={`pkg-btn-${pkg.id}`}
                >
                  Inquire For This Package
                  <ArrowRight size={14} />
                </Link>
              </motion.div>
            ))}
          </div>

          <div style={{ marginTop: '44px', textAlign: 'center' }}>
            <Link to="/packages" className="btn btn-secondary" id="packages-view-all-btn">
              Compare Full Tier Specifications <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          ABOUT TEASER
      ════════════════════════════════════════════════════════ */}
      <section style={{ padding: '90px 5%', background: 'var(--ivory)', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
          <div>
            <SectionLabel>About Mehfil</SectionLabel>
            <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(26px, 3vw, 42px)', fontWeight: 400, color: 'var(--heading)', marginBottom: '18px', lineHeight: 1.1 }}>
              An Atelier Dedicated to{' '}
              <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)' }}>Timeless Poise</span>
            </h2>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '14px' }}>
              Founded on the belief that life's crowning milestones should be felt deeply rather than rushed, MEHFIL crafts sensory environments where every linen fold, floral petal, and ray of candlelight has been orchestrated with reverence.
            </p>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '28px' }}>
              Our hallmark palette of <strong style={{ fontWeight: 600, color: 'var(--text)' }}>Pearl White and Sage Green</strong> honors organic nature and architectural stillness.
            </p>

            <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap', marginBottom: '32px' }}>
              {[['12+', 'Years of Mastery'], ['3', 'International Studios'], ['100%', 'Bespoke']].map(([val, label]) => (
                <div key={label}>
                  <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: 'var(--heading)', lineHeight: 1 }}>{val}</div>
                  <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
                </div>
              ))}
            </div>

            <Link to="/about" className="btn btn-secondary" id="about-read-btn">
              Read Our Philosophy <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
            <img src="/images/service-wedding.png" alt="Mehfil Atelier" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(23,25,20,.7) 0%, transparent 60%)' }} />
            <div style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px', color: '#fff' }}>
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', fontStyle: 'italic', fontWeight: 400, margin: 0, lineHeight: 1.4 }}>
                "Understated luxury is the art of effortless harmony."
              </p>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', letterSpacing: '1.5px', color: 'rgba(227,220,208,.8)', margin: '8px 0 0', textTransform: 'uppercase' }}>
                — Mehfil Curatorial Atelier
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FAQ
      ════════════════════════════════════════════════════════ */}
      <section style={{ padding: '90px 5%', background: 'var(--pearl)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <SectionLabel>Frequent Inquiries</SectionLabel>
            <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(24px, 3vw, 40px)', fontWeight: 400, color: 'var(--heading)', margin: '0 0 12px' }}>
              Frequently Asked <span style={{ fontStyle: 'italic', color: 'var(--olive-medium)' }}>Questions</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  style={{
                    border: `1px solid ${isOpen ? 'var(--champagne)' : 'var(--border)'}`,
                    borderRadius: '16px', overflow: 'hidden',
                    background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
                    transition: 'border-color .2s',
                  }}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%', textAlign: 'left',
                      padding: '20px 24px',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      background: 'none', border: 'none', cursor: 'pointer',
                    }}
                    id={`faq-btn-${idx}`}
                  >
                    <span style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '18px', fontWeight: 500, color: 'var(--heading)', paddingRight: '20px' }}>
                      {faq.question}
                    </span>
                    <span style={{
                      width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                      background: isOpen ? 'var(--grad-active)' : 'var(--grad-secondary)',
                      border: '1px solid var(--border)',
                      display: 'grid', placeItems: 'center',
                      color: isOpen ? '#fff' : 'var(--olive-dark)',
                      transition: 'transform .25s, background .2s',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
                    }}>
                      <ChevronDown size={14} />
                    </span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: .25 }}
                        style={{
                          padding: '0 24px 20px',
                          fontFamily: '"Inter", sans-serif', fontSize: '13px',
                          color: 'var(--muted)', lineHeight: 1.7,
                          borderTop: '1px solid var(--border)',
                          paddingTop: '16px',
                        }}
                      >
                        {faq.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────── */}
      <CtaBanner />

      {/* ── Footer ──────────────────────────────────────────────── */}
      <Footer />

      {/* ── Modals ──────────────────────────────────────────────── */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <StoryModal isOpen={storyOpen} onClose={() => setStoryOpen(false)} />
      <LightboxModal
        isOpen={lightboxData.isOpen}
        image={lightboxData.image}
        title={lightboxData.title}
        location={lightboxData.location}
        onClose={closeLightbox}
      />
    </div>
  );
}
