import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Eye, EyeOff, ArrowRight, Mail, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';

/* ── MEHFIL Arch Monogram ─────────────────────────────────────── */
function MehfilMonogram({ size = 68, light = false }) {
  const gold = light ? '#E8C97D' : '#C5A66B';
  const goldLight = light ? 'rgba(232,201,125,.35)' : 'rgba(197,166,107,.35)';
  return (
    <svg width={size} height={Math.round(size * 0.9)} viewBox="0 0 68 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10 56 L10 30 Q10 8 34 8 Q58 8 58 30 L58 56" stroke={gold} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M18 56 L18 32 Q18 16 34 16 Q50 16 50 32 L50 56" stroke={gold} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" />
      <line x1="10" y1="30" x2="10" y2="56" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="58" y1="30" x2="58" y2="56" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="5"  y1="58" x2="63" y2="58" stroke={gold} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="34" cy="10" r="2.5" fill={gold} />
      <circle cx="34" cy="38" r="3.2" stroke={gold} strokeWidth="1.4" fill="none" />
      <line x1="34" y1="13" x2="34" y2="34.8" stroke={gold} strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      <line x1="34" y1="41.2" x2="34" y2="46" stroke={gold} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
      <circle cx="34" cy="4"  r="1.5" fill={goldLight} />
      <line x1="26" y1="23" x2="42" y2="23" stroke={goldLight} strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

/* ── Shared input style factory ───────────────────────────────── */
const inputBase = {
  width: '100%',
  height: '54px',
  background: '#FAFAF8',
  border: '1px solid #D0D2C0',
  borderRadius: '14px',
  color: '#252821',
  fontSize: '16px',
  padding: '0 18px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif',
  transition: 'border-color .2s, box-shadow .2s',
  boxShadow: '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)',
};

/* ═══════════════════════════════════════════════════════════════
   ADMIN LOGIN PAGE
═══════════════════════════════════════════════════════════════ */
export default function AdminLogin() {
  const { login, isAuthenticated } = useAdminAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [appearance, setAppearance] = useState(null);

  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    fetch('/api/appearance')
      .then((r) => r.json())
      .then((json) => { if (json.success && json.data) setAppearance(json.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  /* Prevent double-submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100dvh',
      fontFamily: '"Inter", sans-serif',
      overflow: 'hidden',
    }}>

      {/* ════════════════════════════════════════════════════════
          LEFT PANEL — Golden Garden Wedding Hall
      ════════════════════════════════════════════════════════ */}
      <div style={{
        width: '50%',
        minHeight: '100dvh',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
        className="admin-login-left"
      >
        {/* Background photo */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url("${appearance?.loginBgLeft || '/images/Golden Garden Wedding Hall.png'}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }} />

        {/* Left-to-right dark olive overlay (improves text readability, keeps image visible) */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(90deg, rgba(24,31,15,.78) 0%, rgba(30,38,19,.48) 45%, rgba(30,38,19,.08) 100%)',
        }} />

        {/* Bottom-to-top gradient for content area */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(0deg, rgba(24,31,15,.82) 0%, rgba(24,31,15,.20) 40%, transparent 70%)',
        }} />

        {/* ── Top branding ── */}
        <div style={{
          position: 'relative', zIndex: 2,
          padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)',
        }}>
          {/* Brand lockup — perfectly centred column */}
          <div style={{
            display: 'inline-flex', flexDirection: 'column',
            alignItems: 'center', width: 'fit-content',
          }}>
            <img src="/images/mono.png" alt="MEHFIL" style={{width:'68px', height:'68px', objectFit:'contain', display:'block', margin:'0 auto'}} />
            <div style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '40px', fontWeight: 500,
              color: '#FAF8F1', letterSpacing: '9px',
              lineHeight: 1, marginTop: '12px',
              textAlign: 'center',
            }}>
              MEHFIL
            </div>
            <div style={{
              fontFamily: '"Inter", sans-serif',
              fontSize: '12px', fontWeight: 500,
              letterSpacing: '3.5px', color: '#D9BC7D',
              marginTop: '7px', textAlign: 'center',
            }}>
              BEYOND THE ORDINARY
            </div>
          </div>
        </div>

        {/* ── Bottom editorial content ── */}
        <div style={{
          position: 'relative', zIndex: 2,
          padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)',
        }}>
          {/* Heading */}
          <h2 style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 3.8vw, 60px)',
            fontWeight: 400, lineHeight: 1.1,
            color: '#FAF8F1', margin: '0 0 0 0',
            maxWidth: '560px',
          }}>
            {appearance?.loginPromoHeading ? (
              appearance.loginPromoHeading
            ) : (
              <>
                Where extraordinary<br />
                events are{' '}
                <em style={{ fontStyle: 'italic', color: '#D9BC7D' }}>born.</em>
              </>
            )}
          </h2>

          {/* Gold divider */}
          <div style={{
            width: '62px', height: '2px',
            background: '#D9BC7D',
            margin: '30px 0',
            borderRadius: '2px',
          }} />

          {/* Description */}
          <p style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: 'clamp(14px, 1.2vw, 18px)',
            lineHeight: 1.65, color: '#E9E7DF',
            maxWidth: '480px', margin: 0,
            fontWeight: 400,
          }}>
            {appearance?.loginPromoText || 'The private administrative suite for MEHFIL — your comprehensive platform for managing luxury events, bookings, clients, and experiences.'}
          </p>

          <p style={{
            marginTop: '40px', fontSize: '10px',
            letterSpacing: '2.5px', color: 'rgba(217,188,125,.6)',
            fontWeight: 500, textTransform: 'uppercase',
          }}>
            A Project by ALYR
          </p>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          RIGHT PANEL — Elegant Ivory and Gold Wave Border
      ════════════════════════════════════════════════════════ */}
      <div
        className="admin-login-right"
        style={{
          flex: 1,
          minHeight: '100dvh',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        {/* Background — the wave border image fills the entire right panel */}
        <div style={{
          position: 'fixed',
          top: 0, bottom: 0, right: 0,
          width: '50%',
          backgroundImage: 'url("/images/Elegant Ivory and Gold Wave Border.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          zIndex: 0,
          pointerEvents: 'none',
        }}
          className="admin-login-right-bg"
        />

        {/* ── Login form — transparent container ── */}
        <div style={{
          position: 'relative', zIndex: 1,
          width: 'clamp(300px, 68%, 560px)',
          padding: 'clamp(32px, 5vh, 56px) 0',
        }}>

          {/* Admin Portal badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: '#E4E9D8',
            border: '1px solid #D5DEC8',
            borderRadius: '30px', padding: '10px 24px',
            marginBottom: '20px',
          }}>
            <Lock size={14} style={{ color: '#30462A' }} />
            <span style={{
              fontFamily: '"Inter", sans-serif',
              fontSize: '14px', fontWeight: 600,
              letterSpacing: '2px', color: '#30462A',
              textTransform: 'uppercase',
            }}>
              Admin Portal
            </span>
          </div>

          {/* Welcome heading */}
          <h1 style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(42px, 4vw, 64px)',
            fontWeight: 400, color: '#252821',
            lineHeight: 1.05, margin: '0 0 14px',
          }}>
            {appearance?.loginWelcomeHeading || 'Welcome Back'}
          </h1>

          {/* Gold underline divider */}
          <div style={{
            width: '56px', height: '2px',
            background: 'linear-gradient(90deg, #C5A15E, rgba(197,161,94,.2))',
            borderRadius: '2px', marginBottom: '16px',
          }} />

          {/* Subtitle */}
          <p style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: '17px', fontWeight: 400,
            color: '#353832', lineHeight: 1.5,
            marginBottom: error ? '20px' : '28px',
          }}>
            {appearance?.loginDescription || 'Sign in to access the MEHFIL administration suite.'}
          </p>

          {/* ── Error alert (only shown when error exists) ── */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: '10px',
              background: '#FDE7E5',
              border: '1px solid #F5B8B3',
              borderRadius: '12px',
              padding: '14px 18px',
              marginBottom: '24px',
            }}>
              <AlertTriangle size={16} style={{ color: '#C62828', flexShrink: 0, marginTop: '1px' }} />
              <span style={{
                fontFamily: '"Inter", sans-serif',
                fontSize: '14px', color: '#C62828', lineHeight: 1.5,
              }}>
                {error}
              </span>
            </div>
          )}

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Email field */}
            <div>
              <label style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                fontFamily: '"Inter", sans-serif',
                fontSize: '13px', fontWeight: 600,
                letterSpacing: '1.5px', color: '#30462A',
                marginBottom: '9px', textTransform: 'uppercase',
              }}>
                <Mail size={13} />
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                required
                autoComplete="email"
                placeholder="Enter your admin email"
                style={inputBase}
                onFocus={(e) => {
                  e.target.style.borderColor = '#89945D';
                  e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#D0D2C0';
                  e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)';
                }}
              />
            </div>

            {/* Password field */}
            <div>
              <label style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                fontFamily: '"Inter", sans-serif',
                fontSize: '13px', fontWeight: 600,
                letterSpacing: '1.5px', color: '#30462A',
                marginBottom: '9px', textTransform: 'uppercase',
              }}>
                <Lock size={13} />
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  style={{ ...inputBase, paddingRight: '52px' }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#89945D';
                    e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D0D2C0';
                    e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute', right: '16px',
                    top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    cursor: 'pointer', color: '#74786D',
                    display: 'flex', alignItems: 'center', padding: 0,
                  }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div style={{textAlign:'right', marginBottom:'8px'}}>
              <a href="/admin/forgot-password" style={{fontSize:'13px', color:'#52633F', textDecoration:'none', fontFamily:'"Inter", sans-serif'}}>Forgot Password?</a>
            </div>

            {/* Sign In button */}
            <button
              id="admin-login-submit"
              type="submit"
              disabled={loading}
              style={{
                marginTop: '4px',
                width: '100%',
                height: '60px',
                background: loading
                  ? 'linear-gradient(180deg, #7A8450 0%, #515A30 50%, #3A4118 100%)'
                  : 'linear-gradient(180deg, #89945D 0%, #606C39 30%, #414B20 65%, #303713 100%)',
                color: '#FFFFFF',
                border: '1px solid rgba(164,173,111,.45)',
                borderRadius: '16px',
                fontSize: '16px',
                fontWeight: 600,
                letterSpacing: '2px',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                fontFamily: '"Inter", sans-serif',
                textTransform: 'uppercase',
                boxShadow: loading
                  ? 'none'
                  : '0 8px 22px rgba(48,55,19,.22), inset 0 3px 8px rgba(255,255,255,.10)',
                transition: 'filter .2s, transform .15s, box-shadow .2s',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.filter = 'brightness(1.08)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(48,55,19,.28), inset 0 3px 8px rgba(255,255,255,.10)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.filter = 'brightness(1)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 22px rgba(48,55,19,.22), inset 0 3px 8px rgba(255,255,255,.10)';
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '18px', height: '18px',
                    border: '2px solid rgba(255,255,255,.3)',
                    borderTop: '2px solid #fff',
                    borderRadius: '50%',
                    animation: 'spin .75s linear infinite',
                    flexShrink: 0,
                  }} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* ── Security notice ── */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: '11px',
            marginTop: '38px',
          }}>
            <ShieldCheck
              size={18}
              style={{ color: '#A48642', flexShrink: 0, marginTop: '1px' }}
              strokeWidth={1.6}
            />
            <p style={{
              fontFamily: '"Inter", sans-serif',
              fontSize: '14px', color: '#55584E',
              lineHeight: 1.55, margin: 0,
            }}>
              This is a private administrative portal.<br />
              Unauthorised access is strictly prohibited.
            </p>
          </div>

          {/* Back to website link */}
          <div style={{ marginTop: '28px', textAlign: 'center' }}>
            <a
              href="/"
              style={{
                fontFamily: '"Inter", sans-serif',
                fontSize: '12px', color: '#7E8956',
                textDecoration: 'none', letterSpacing: '0.5px',
                transition: 'color .15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#414B20'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#7E8956'; }}
            >
              ← Return to MEHFIL Website
            </a>
          </div>
        </div>
      </div>

      {/* ── Styles ── */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Mobile stacked layout */
        @media (max-width: 1023px) {
          .admin-login-left {
            display: none !important;
          }
          .admin-login-right {
            width: 100% !important;
            flex: none !important;
            min-height: 100dvh;
          }
          .admin-login-right-bg {
            width: 100% !important;
            position: fixed !important;
          }
        }

        /* Tablet adjustments */
        @media (min-width: 768px) and (max-width: 1023px) {
          .admin-login-left {
            display: flex !important;
            width: 45% !important;
          }
          .admin-login-right {
            width: 55% !important;
          }
          .admin-login-right-bg {
            width: 55% !important;
          }
        }
      `}</style>
    </div>
  );
}
