import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Search, Menu, X, ChevronDown, Calendar, ArrowRight } from 'lucide-react';
import { SERVICES_LIST } from '../data/mehfilData';

/* ── Service icons map ────────────────────────────────────────── */
const SERVICE_ICONS = {
  weddings:         <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 2l1.5 4.5h4.5l-3.5 2.5 1.5 4.5L12 11l-4 2.5 1.5-4.5L6 6.5h4.5z"/><path d="M5 20h14M8 20v-5a4 4 0 0 1 8 0v5"/></svg>,
  birthdays:        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 7H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M12 7V4M8 7V5M16 7V5"/></svg>,
  anniversaries:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  'corporate-events':<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M12 12v5M9.5 12h5"/></svg>,
  'concerts-shows': <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>,
};
const DEFAULT_ICON = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>;

/* ── Leaf corner decoration ───────────────────────────────────── */
function LeafCorner() {
  return (
    <svg className="leaf-corner" width="90" height="80" viewBox="0 0 90 80" fill="none" aria-hidden="true">
      <path d="M0 0 Q40 0 40 40 Q40 70 0 80Z" fill="rgba(197,166,107,.18)" />
      <path d="M0 0 Q28 2 30 28 Q32 55 0 60Z" fill="rgba(197,166,107,.12)" />
      <path d="M5 5 Q22 8 24 24" stroke="rgba(197,166,107,.4)" strokeWidth="1" fill="none" />
      <circle cx="8" cy="6" r="2" fill="rgba(197,166,107,.35)" />
      <circle cx="18" cy="20" r="1.5" fill="rgba(197,166,107,.25)" />
    </svg>
  );
}

/* ── Services dropdown ────────────────────────────────────────── */
function ServicesDropdown({ services, onClose }) {
  return (
    <div
      /* Stop pointer events from bubbling so moving into the dropdown doesn't trigger outside-click */
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        top: 'calc(100% + 12px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '480px',
        maxWidth: 'calc(100vw - 32px)',
        background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
        border: '1px solid rgba(197,166,107,.35)',
        borderRadius: '20px',
        boxShadow: '0 24px 64px rgba(72,59,35,.18), 0 4px 16px rgba(72,59,35,.08)',
        padding: '16px',
        zIndex: 9999,
        animation: 'dropdownFade 0.18s ease',
      }}
      role="menu"
      aria-label="Services menu"
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
        {services.map((s) => (
          <Link
            key={s.slug}
            to={`/services/${s.slug}`}
            onClick={onClose}
            role="menuitem"
            style={{
              display: 'flex', alignItems: 'center', gap: '11px',
              padding: '11px 13px', borderRadius: '12px',
              textDecoration: 'none', color: '#30322B',
              transition: 'background .15s, border-color .15s',
              border: '1px solid transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(197,166,107,.1)';
              e.currentTarget.style.borderColor = 'rgba(197,166,107,.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <span style={{
              width: '34px', height: '34px', borderRadius: '9px', flexShrink: 0,
              background: 'rgba(197,166,107,.1)', border: '1px solid rgba(197,166,107,.35)',
              display: 'grid', placeItems: 'center', color: '#C5A66B',
            }}>
              {SERVICE_ICONS[s.slug] || DEFAULT_ICON}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 500, lineHeight: 1.2, color: '#252821', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.title}
              </div>
              <div style={{ fontSize: '11px', color: '#65665D', marginTop: '2px' }}>
                {s.subtitle ? s.subtitle.split('&')[0].trim() : 'View details'}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* View All button */}
      <Link
        to="/services"
        onClick={onClose}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          padding: '12px', borderRadius: '13px',
          background: 'var(--grad-primary)',
          color: '#fff', textDecoration: 'none',
          fontSize: '12px', fontWeight: 600, letterSpacing: '1px',
          boxShadow: '0 6px 16px rgba(52,59,22,.22)',
          transition: 'filter .15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.08)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; }}
      >
        View All Services <ArrowRight size={13} />
      </Link>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN NAVBAR
═══════════════════════════════════════════════════════════════ */
export default function Navbar({ onOpenSearch }) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [scrolled, setScrolled]         = useState(false);
  const location   = useLocation();
  const servicesRef = useRef(null);

  /* ── Scroll detection ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Close everything on route change ── */
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  /* ── Outside click → close dropdown ── */
  useEffect(() => {
    if (!servicesOpen) return;
    const handler = (e) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [servicesOpen]);

  /* ── Escape key → close dropdown ── */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setServicesOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ── Ctrl+K → open search ── */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); onOpenSearch?.(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenSearch]);

  const navLinks = [
    { name: 'Home',      path: '/' },
    { name: 'Services',  path: '/services', hasDropdown: true },
    { name: 'Portfolio', path: '/portfolio' },
    { name: 'Packages',  path: '/packages' },
    { name: 'About',     path: '/about' },
    { name: 'Contact',   path: '/contact' },
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const toggleServices = () => setServicesOpen((prev) => !prev);
  const closeServices  = () => setServicesOpen(false);

  /* ── Shared nav link styles ── */
  const pillStyle = (active) => ({
    fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 500,
    letterSpacing: '.3px', textDecoration: 'none', padding: '8px 16px',
    borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '4px',
    color: active ? '#fff' : 'var(--text)',
    background: active ? 'var(--grad-active)' : 'transparent',
    border: active ? '1px solid var(--champagne)' : '1px solid transparent',
    boxShadow: active ? '0 4px 10px rgba(52,59,22,.3), inset 0 1px 1px rgba(255,255,255,.25)' : 'none',
    transition: 'background .2s, color .2s',
  });

  return (
    <>
      {/* ── Desktop Navbar ─────────────────────────────────────── */}
      <header
        className="mehfil-navbar"
        style={{ boxShadow: scrolled ? '0 8px 28px rgba(91,72,37,.16)' : '0 6px 20px rgba(91,72,37,.12)' }}
      >
        <LeafCorner />

        {/* ── Brand lockup ── */}
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0px', textDecoration: 'none', flexShrink: 0 }}>
          <img src="/images/mono.png" style={{ height: '85px', width: 'auto', objectFit: 'contain', display: 'block', marginRight: '-12px', transform: 'translateY(-3px)' }} alt="MEHFIL monogram" />
          <div style={{
            display: 'inline-flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            width: 'fit-content', textAlign: 'center',
          }}>
            <div style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '28px', fontWeight: 500,
              color: '#1D2119', letterSpacing: '6px',
              lineHeight: 1, margin: 0,
              /* Compensate for letter-spacing on last char */
              paddingRight: '0px',
              textAlign: 'center',
            }}>
              MEHFIL
            </div>
            <div style={{
              fontFamily: '"Inter", sans-serif',
              fontSize: '9px', letterSpacing: '3.5px',
              color: '#7E8956', marginTop: '4px',
              fontWeight: 500, textAlign: 'center',
            }}>
              BEYOND THE ORDINARY
            </div>
          </div>
        </Link>

        {/* ── Centered pill nav ── */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {navLinks.map((item) => {
            if (item.hasDropdown) {
              return (
                <div key={item.name} ref={servicesRef} style={{ position: 'relative' }}>
                  <button
                    id="services-dropdown-btn"
                    onClick={toggleServices}
                    aria-haspopup="true"
                    aria-expanded={servicesOpen}
                    style={{
                      ...pillStyle(isActive(item.path)),
                      cursor: 'pointer',
                      border: isActive(item.path)
                        ? '1px solid var(--champagne)'
                        : (servicesOpen ? '1px solid rgba(197,166,107,.4)' : '1px solid transparent'),
                      background: isActive(item.path)
                        ? 'var(--grad-active)'
                        : (servicesOpen ? 'rgba(197,166,107,.1)' : 'transparent'),
                    }}
                  >
                    {item.name}
                    <ChevronDown
                      size={12}
                      style={{
                        transition: 'transform .2s',
                        transform: servicesOpen ? 'rotate(180deg)' : 'rotate(0)',
                      }}
                    />
                  </button>

                  {servicesOpen && (
                    <ServicesDropdown
                      services={SERVICES_LIST.slice(0, 8)}
                      onClose={closeServices}
                    />
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/'}
                style={({ isActive: active }) => pillStyle(active)}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) e.currentTarget.style.background = 'rgba(98,109,64,.07)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) e.currentTarget.style.background = 'transparent';
                }}
              >
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* ── Right actions ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <button
            className="icon-btn"
            onClick={onOpenSearch}
            aria-label="Open search"
            id="navbar-search-btn"
            style={{ display: 'none' }}
          >
            <Search size={16} />
          </button>
          <button className="icon-btn" style={{ '@media(minWidth:768px)': { display: 'grid' } }} onClick={onOpenSearch} aria-label="Search" id="navbar-search-btn-md">
            <Search size={16} />
          </button>

          <Link
            to="/plan-event"
            className="btn btn-primary nav-cta"
            id="navbar-plan-cta"
            style={{ display: 'none' }}
          >
            <Calendar size={15} />
            Plan Your Event
          </Link>
          <Link
            to="/plan-event"
            className="btn btn-primary nav-cta"
            id="navbar-plan-cta-lg"
          >
            <Calendar size={15} />
            Plan Your Event
          </Link>

          {/* Mobile hamburger */}
          <button
            className="icon-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            id="navbar-mobile-menu-btn"
            style={{ display: 'none' }}
          >
            <Menu size={18} />
          </button>
          <button
            className="icon-btn navbar-hamburger"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* ── Mobile Drawer ─────────────────────────────────────── */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: 'rgba(23,25,20,.5)', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              position: 'absolute', top: 0, right: 0,
              width: 'min(320px, 90vw)', height: '100vh',
              background: 'linear-gradient(180deg,#F8F3EB 0%,#F0E8DC 100%)',
              borderLeft: '1px solid #E3DCD0',
              boxShadow: '-20px 0 60px rgba(72,59,35,.2)',
              display: 'flex', flexDirection: 'column',
              overflowY: 'auto', padding: '24px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              {/* Brand lockup — centred */}
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '22px', fontWeight: 500, color: '#1D2119', letterSpacing: '6px' }}>
                  MEHFIL
                </div>
                <div style={{ fontSize: '8px', letterSpacing: '3px', color: '#7E8956', marginTop: '3px', fontWeight: 500, textAlign: 'center' }}>
                  BEYOND THE ORDINARY
                </div>
              </div>
              <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
              {navLinks.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '14px 16px', borderRadius: '14px',
                    textDecoration: 'none', fontSize: '15px', fontWeight: 500,
                    fontFamily: '"Inter", sans-serif', letterSpacing: '.2px',
                    color: isActive(item.path) ? '#fff' : '#30322B',
                    background: isActive(item.path) ? 'var(--grad-active)' : 'transparent',
                    border: isActive(item.path) ? '1px solid var(--champagne)' : '1px solid transparent',
                    transition: 'background .2s',
                  }}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #E3DCD0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link
                to="/plan-event"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setMobileOpen(false)}
              >
                <Calendar size={15} /> Plan Your Event
              </Link>
            </div>

            <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '10px', letterSpacing: '0.15em', color: '#788151', opacity: .7 }}>
              A PROJECT BY ALYR
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes dropdownFade {
          from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @media (max-width: 1023px) {
          .navbar-hamburger { display: grid !important; }
          #navbar-plan-cta-lg { display: none !important; }
        }
        @media (min-width: 1024px) {
          .navbar-hamburger { display: none !important; }
          #navbar-search-btn-md { display: grid !important; }
        }
        @media (max-width: 767px) {
          #navbar-search-btn-md { display: none !important; }
        }
        @media (min-width: 768px) {
          #navbar-search-btn-md { display: grid !important; }
        }
      `}</style>
    </>
  );
}
