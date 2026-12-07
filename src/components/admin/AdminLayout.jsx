import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  LayoutDashboard, MessageSquare, CalendarCheck,
  Sparkles, Package, Image, Users, UsersRound, Star,
  Settings, LogOut, Menu, Bell, ChevronDown,
  Search, Tag, FileText, Palette,
} from 'lucide-react';

/* ── Navigation items ─────────────────────────────────────────── */
const NAV_ITEMS = [
  { label: 'Dashboard',       path: '/admin/dashboard',     icon: LayoutDashboard },
  { label: 'Inquiries',       path: '/admin/inquiries',     icon: MessageSquare },
  { label: 'Bookings',        path: '/admin/bookings',      icon: CalendarCheck },
  { label: 'Clients',         path: '/admin/clients',       icon: Users },
  { label: 'Services',        path: '/admin/services',      icon: Sparkles },
  { label: 'Packages',        path: '/admin/packages',      icon: Package },
  { label: 'Deals',           path: '/admin/deals',         icon: Tag },
  { label: 'Portfolio',       path: '/admin/portfolio',     icon: Image },
  { label: 'Team & Access',   path: '/admin/team',          icon: UsersRound },
  { label: 'Reviews',         path: '/admin/reviews',       icon: Star },
  { label: 'Notifications',   path: '/admin/notifications', icon: Bell },
  { label: 'Activity Logs',   path: '/admin/activity-logs', icon: FileText },
  { label: 'Appearance',      path: '/admin/appearance',    icon: Palette },
  { label: 'Settings',        path: '/admin/settings',      icon: Settings },
];

/* ── Sidebar content ──────────────────────────────────────────── */
function SidebarContent({ adminUser, onLogout, onNavClick }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Brand — mono logo + text lockup */}
      <div style={{
        padding: '20px 16px 18px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        {/* mono.png replaces the SVG arch icon */}
        <img
          src="/images/mono.png"
          alt="MEHFIL"
          style={{ width: '82px', height: '82px', objectFit: 'contain', display: 'block' }}
        />
        <div style={{
          display: 'inline-flex', flexDirection: 'column',
          alignItems: 'center', marginTop: '-16px', textAlign: 'center',
        }}>
          <div style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '26px', fontWeight: 600,
            color: 'var(--heading)', letterSpacing: '5px',
            lineHeight: 1, textAlign: 'center',
          }}>
            MEHFIL
          </div>
          <div style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: '9.5px', fontWeight: 500,
            color: 'var(--gold)', marginTop: '4px',
            letterSpacing: '2.5px', textAlign: 'center',
          }}>
            BEYOND THE ORDINARY
          </div>
        </div>
        <div style={{
          marginTop: '12px', height: '1px', width: '100%',
          background: 'linear-gradient(90deg, transparent, var(--champagne), transparent)',
        }} />
      </div>

      {/* Navigation — larger font + more padding */}
      <nav
        style={{
          flex: 1, overflowY: 'auto', padding: '12px 8px',
          scrollbarWidth: 'thin', scrollbarColor: 'var(--sage) transparent',
        }}
      >
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onNavClick}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '12px 14px', borderRadius: '14px',
              marginBottom: '3px', textDecoration: 'none',
              fontFamily: '"Inter", sans-serif',
              fontSize: '14px',   /* ← larger than before (was 13.5px) */
              fontWeight: 450,
              color: isActive ? '#fff' : 'var(--text)',
              background: isActive ? 'var(--grad-active)' : 'transparent',
              boxShadow: isActive
                ? '0 5px 12px rgba(52,59,22,.25), inset 0 1px 1px rgba(255,255,255,.24)'
                : 'none',
              transition: 'background .2s, color .2s',
              letterSpacing: '.2px',
            })}
          >
            <Icon size={17} style={{ flexShrink: 0 }} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom: user + sign out (NO venue photo) */}
      <div style={{ padding: '0 8px 16px', flexShrink: 0 }}>

        {/* User row */}
        {adminUser && (
          <div style={{
            padding: '10px 12px', marginBottom: '8px',
            background: 'rgba(197,166,107,.08)',
            border: '1px solid rgba(197,166,107,.2)',
            borderRadius: '12px',
          }}>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, color: 'var(--heading)' }}>
              {adminUser.name}
            </div>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', color: 'var(--gold)', marginTop: '2px', letterSpacing: '1px', textTransform: 'uppercase' }}>
              {adminUser.role || 'Admin'}
            </div>
          </div>
        )}

        {/* Sign out */}
        <button
          onClick={onLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
            padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(220,38,38,.2)',
            background: 'none', color: '#e55a5a',
            fontFamily: '"Inter", sans-serif', fontSize: '13px', cursor: 'pointer',
            transition: 'background .2s, border-color .2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(220,38,38,.08)'; e.currentTarget.style.borderColor = 'rgba(220,38,38,.4)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.borderColor = 'rgba(220,38,38,.2)'; }}
        >
          <LogOut size={15} style={{ flexShrink: 0 }} />
          <span>Sign Out</span>
        </button>

        <p style={{
          marginTop: '12px', textAlign: 'center',
          fontFamily: '"Inter", sans-serif', fontSize: '9px',
          letterSpacing: '1.5px', color: 'var(--muted)', opacity: .6,
          textTransform: 'uppercase',
        }}>
          A Project by ALYR
        </p>
      </div>
    </div>
  );
}

/* ── Topbar ───────────────────────────────────────────────────── */
function AdminTopbar({ adminUser, onMenuOpen }) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchVal, setSearchVal]       = useState('');
  const userMenuRef = useRef(null);
  const navigate    = useNavigate();
  const location    = useLocation();
  const { logout }  = useAdminAuth();

  const pageTitle = NAV_ITEMS.find((n) => location.pathname.startsWith(n.path))?.label || 'Admin';

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', height: '64px', flexShrink: 0,
      background: 'linear-gradient(180deg,#F8F3EB 0%,#F3ECE0 100%)',
      borderBottom: '1px solid var(--border)',
      boxShadow: '0 2px 8px rgba(72,59,35,.06)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>

      {/* Left: hamburger + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onMenuOpen}
          className="icon-btn"
          aria-label="Open menu"
          id="topbar-hamburger"
          style={{ display: 'none' }}
        >
          <Menu size={18} />
        </button>
        <div>
          <h2 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 600, color: 'var(--heading)' }}>
            {pageTitle}
          </h2>
          <p style={{ margin: 0, fontFamily: '"Inter", sans-serif', fontSize: '12px', color: 'var(--muted)' }}>
            Here's what's happening with Mehfil today.
          </p>
        </div>
      </div>

      {/* Right: search + bell + user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'var(--pearl)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '8px 14px', width: '240px',
        }}>
          <Search size={14} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          <input
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search events, clients, booki…"
            style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: '"Inter", sans-serif', fontSize: '12px', color: 'var(--text)', flex: 1, minWidth: 0 }}
          />
          <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', color: 'var(--muted)', background: 'var(--border)', borderRadius: '4px', padding: '2px 5px', flexShrink: 0 }}>Ctrl K</span>
        </div>

        {/* Notification bell */}
        <button
          className="icon-btn"
          aria-label="Notifications"
          onClick={() => navigate('/admin/notifications')}
          style={{ position: 'relative' }}
        >
          <Bell size={16} />
          <span style={{
            position: 'absolute', top: '8px', right: '8px',
            width: '7px', height: '7px', borderRadius: '50%',
            background: '#EF4444', border: '1.5px solid #F8F3EB',
          }} />
        </button>

        {/* User avatar + dropdown */}
        <div ref={userMenuRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setUserMenuOpen((p) => !p)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '6px 10px', borderRadius: '10px',
              transition: 'background .2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
          >
            <div style={{
              width: '34px', height: '34px', borderRadius: '50%',
              background: 'var(--grad-active)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontFamily: '"Inter", sans-serif',
              fontSize: '14px', fontWeight: 600, flexShrink: 0,
              overflow: 'hidden',
            }}>
              {adminUser?.avatar
                ? <img src={adminUser.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (adminUser?.name || 'A').charAt(0).toUpperCase()
              }
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, color: 'var(--heading)', lineHeight: 1.2 }}>
                {adminUser?.name || 'Admin'}
              </div>
              <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {adminUser?.role || 'Admin'}
              </div>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--muted)', transition: 'transform .2s', transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
          </button>

          {userMenuOpen && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0,
              width: '180px',
              background: 'linear-gradient(145deg,#FCFAF6,#F6F1E9)',
              border: '1px solid var(--border)', borderRadius: '14px',
              boxShadow: '0 12px 32px rgba(72,59,35,.15)',
              overflow: 'hidden', zIndex: 200,
            }}>
              {[{ label: 'Settings', path: '/admin/settings' }, { label: 'Dashboard', path: '/admin/dashboard' }].map((item) => (
                <button key={item.path} onClick={() => { navigate(item.path); setUserMenuOpen(false); }}
                  style={{ width: '100%', padding: '11px 16px', background: 'none', border: 'none', textAlign: 'left', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--text)', cursor: 'pointer', transition: 'background .15s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
                >
                  {item.label}
                </button>
              ))}
              <div style={{ height: '1px', background: 'var(--border)', margin: '0 12px' }} />
              <button onClick={() => { handleLogout(); setUserMenuOpen(false); }}
                style={{ width: '100%', padding: '11px 16px', background: 'none', border: 'none', textAlign: 'left', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: '#e55a5a', cursor: 'pointer', transition: 'background .15s' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(220,38,38,.06)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 1023px) { #topbar-hamburger { display: grid !important; } }
      `}</style>
    </header>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN LAYOUT
═══════════════════════════════════════════════════════════════ */
const SIDEBAR_W = 220;

export default function AdminLayout() {
  const { adminUser, isAuthenticated, isLoading, logout } = useAdminAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin/login', { state: { from: location }, replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/admin/login', { replace: true }); };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--pearl)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--muted)' }}>Loading…</p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--pearl)' }}>

      {/* Desktop Sidebar */}
      <aside
        style={{
          width: `${SIDEBAR_W}px`, flexShrink: 0,
          background: 'linear-gradient(180deg,#F8F3EB 0%,#F3ECE0 100%)',
          borderRight: '1px solid var(--border)',
          boxShadow: '2px 0 8px rgba(72,59,35,.06)',
          position: 'sticky', top: 0, height: '100vh',
          overflow: 'hidden', zIndex: 50,
        }}
        className="admin-sidebar-desktop"
      >
        <SidebarContent adminUser={adminUser} onLogout={handleLogout} onNavClick={() => {}} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200 }} onClick={() => setMobileOpen(false)}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.5)', backdropFilter: 'blur(4px)' }} />
          <aside
            style={{
              position: 'absolute', top: 0, left: 0,
              width: `${SIDEBAR_W}px`, height: '100%',
              background: 'linear-gradient(180deg,#F8F3EB 0%,#F3ECE0 100%)',
              borderRight: '1px solid var(--border)',
              boxShadow: '4px 0 20px rgba(72,59,35,.15)',
              zIndex: 201,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent adminUser={adminUser} onLogout={handleLogout} onNavClick={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowX: 'hidden' }}>
        <AdminTopbar adminUser={adminUser} onMenuOpen={() => setMobileOpen(true)} />
        <main style={{ flex: 1, padding: '28px 24px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 1023px) { .admin-sidebar-desktop { display: none !important; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
