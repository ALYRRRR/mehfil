import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, AlertTriangle } from 'lucide-react';

/* ── Shared input style ───────────────────────────────────────── */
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

export default function AdminForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      /* Always show success regardless of whether email exists */
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    navigate(`/admin/verify-code?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100dvh',
      fontFamily: '"Inter", sans-serif',
      overflow: 'hidden',
    }}>
      {/* ══ LEFT PANEL ══════════════════════════════════════════════ */}
      <div
        style={{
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
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url("/images/Golden Garden Wedding Hall.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(90deg, rgba(24,31,15,.78) 0%, rgba(30,38,19,.48) 45%, rgba(30,38,19,.08) 100%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(0deg, rgba(24,31,15,.82) 0%, rgba(24,31,15,.20) 40%, transparent 70%)',
        }} />

        {/* Top branding */}
        <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', width: 'fit-content' }}>
            <img src="/images/mono.png" alt="MEHFIL" style={{ width: '68px', height: '68px', objectFit: 'contain', display: 'block', margin: '0 auto' }} />
            <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '40px', fontWeight: 500, color: '#FAF8F1', letterSpacing: '9px', lineHeight: 1, marginTop: '12px', textAlign: 'center' }}>
              MEHFIL
            </div>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', fontWeight: 500, letterSpacing: '3.5px', color: '#D9BC7D', marginTop: '7px', textAlign: 'center' }}>
              BEYOND THE ORDINARY
            </div>
          </div>
        </div>

        {/* Bottom editorial content */}
        <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(36px, 3.8vw, 60px)', fontWeight: 400, lineHeight: 1.1, color: '#FAF8F1', margin: '0 0 0 0', maxWidth: '560px' }}>
            Secure your<br />
            access with <em style={{ fontStyle: 'italic', color: '#D9BC7D' }}>grace.</em>
          </h2>
          <div style={{ width: '62px', height: '2px', background: '#D9BC7D', margin: '30px 0', borderRadius: '2px' }} />
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: 'clamp(14px, 1.2vw, 18px)', lineHeight: 1.65, color: '#E9E7DF', maxWidth: '480px', margin: 0, fontWeight: 400 }}>
            Reset your password securely. We'll send a verification code to your registered email address.
          </p>
          <p style={{ marginTop: '40px', fontSize: '10px', letterSpacing: '2.5px', color: 'rgba(217,188,125,.6)', fontWeight: 500, textTransform: 'uppercase' }}>
            A Project by ALYR
          </p>
        </div>
      </div>

      {/* ══ RIGHT PANEL ═════════════════════════════════════════════ */}
      <div
        className="admin-login-right"
        style={{ flex: 1, minHeight: '100dvh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', overflowX: 'hidden' }}
      >
        <div style={{
          position: 'fixed', top: 0, bottom: 0, right: 0, width: '50%',
          backgroundImage: 'url("/images/Elegant Ivory and Gold Wave Border.png")',
          backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat',
          zIndex: 0, pointerEvents: 'none',
        }} className="admin-login-right-bg" />

        <div style={{ position: 'relative', zIndex: 1, width: 'clamp(300px, 68%, 560px)', padding: 'clamp(32px, 5vh, 56px) 0' }}>

          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#E4E9D8', border: '1px solid #D5DEC8', borderRadius: '30px', padding: '10px 24px', marginBottom: '20px' }}>
            <Mail size={14} style={{ color: '#30462A' }} />
            <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: 600, letterSpacing: '2px', color: '#30462A', textTransform: 'uppercase' }}>
              Reset Password
            </span>
          </div>

          <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(42px, 4vw, 64px)', fontWeight: 400, color: '#252821', lineHeight: 1.05, margin: '0 0 14px' }}>
            Reset Password
          </h1>

          <div style={{ width: '56px', height: '2px', background: 'linear-gradient(90deg, #C5A15E, rgba(197,161,94,.2))', borderRadius: '2px', marginBottom: '16px' }} />

          {!submitted ? (
            <>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '17px', fontWeight: 400, color: '#353832', lineHeight: 1.5, marginBottom: error ? '20px' : '28px' }}>
                Enter your admin email address to receive a verification code.
              </p>

              {error && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#FDE7E5', border: '1px solid #F5B8B3', borderRadius: '12px', padding: '14px 18px', marginBottom: '24px' }}>
                  <AlertTriangle size={16} style={{ color: '#C62828', flexShrink: 0, marginTop: '1px' }} />
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: '#C62828', lineHeight: 1.5 }}>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, letterSpacing: '1.5px', color: '#30462A', marginBottom: '9px', textTransform: 'uppercase' }}>
                    <Mail size={13} />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    required
                    autoComplete="email"
                    placeholder="Enter your admin email"
                    style={inputBase}
                    onFocus={(e) => { e.target.style.borderColor = '#89945D'; e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)'; }}
                    onBlur={(e) => { e.target.style.borderColor = '#D0D2C0'; e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)'; }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    marginTop: '4px', width: '100%', height: '60px',
                    background: loading
                      ? 'linear-gradient(180deg, #7A8450 0%, #515A30 50%, #3A4118 100%)'
                      : 'linear-gradient(180deg, #89945D 0%, #606C39 30%, #414B20 65%, #303713 100%)',
                    color: '#FFFFFF', border: '1px solid rgba(164,173,111,.45)', borderRadius: '16px',
                    fontSize: '16px', fontWeight: 600, letterSpacing: '2px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                    fontFamily: '"Inter", sans-serif', textTransform: 'uppercase',
                    boxShadow: loading ? 'none' : '0 8px 22px rgba(48,55,19,.22), inset 0 3px 8px rgba(255,255,255,.10)',
                    transition: 'filter .2s, transform .15s, box-shadow .2s',
                  }}
                  onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.filter = 'brightness(1.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
                  onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {loading ? (
                    <>
                      <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin .75s linear infinite', flexShrink: 0 }} />
                      Sending...
                    </>
                  ) : (
                    <>Send Verification Code <ArrowRight size={17} /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '17px', fontWeight: 400, color: '#353832', lineHeight: 1.5, marginBottom: '8px' }}>
                If an account exists for <strong style={{ color: '#252821' }}>{email}</strong>, a verification code has been sent. Please check your inbox.
              </p>
              <button
                onClick={handleContinue}
                style={{
                  width: '100%', height: '60px',
                  background: 'linear-gradient(180deg, #89945D 0%, #606C39 30%, #414B20 65%, #303713 100%)',
                  color: '#FFFFFF', border: '1px solid rgba(164,173,111,.45)', borderRadius: '16px',
                  fontSize: '16px', fontWeight: 600, letterSpacing: '2px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                  fontFamily: '"Inter", sans-serif', textTransform: 'uppercase',
                  boxShadow: '0 8px 22px rgba(48,55,19,.22), inset 0 3px 8px rgba(255,255,255,.10)',
                }}
              >
                Enter Verification Code <ArrowRight size={17} />
              </button>
            </div>
          )}

          <div style={{ marginTop: '28px', textAlign: 'center' }}>
            <a href="/admin/login" style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', color: '#7E8956', textDecoration: 'none', letterSpacing: '0.5px', transition: 'color .15s' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#414B20'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#7E8956'; }}>
              ← Return to Sign In
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 1023px) {
          .admin-login-left { display: none !important; }
          .admin-login-right { width: 100% !important; flex: none !important; min-height: 100dvh; }
          .admin-login-right-bg { width: 100% !important; position: fixed !important; }
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          .admin-login-left { display: flex !important; width: 45% !important; }
          .admin-login-right { width: 55% !important; }
          .admin-login-right-bg { width: 55% !important; }
        }
      `}</style>
    </div>
  );
}
