import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';

export default function AdminVerifyCode() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';

  const [otp, setOtp]             = useState(['', '', '', '', '', '']);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [countdown, setCountdown] = useState(60);
  const [resending, setResending] = useState(false);
  const inputsRef = useRef([]);

  /* 60s resend countdown */
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    setError('');
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = [...otp];
    for (let i = 0; i < pasted.length; i++) updated[i] = pasted[i];
    setOtp(updated);
    const nextEmpty = updated.findIndex((v) => !v);
    const focusIdx = nextEmpty === -1 ? 5 : nextEmpty;
    inputsRef.current[focusIdx]?.focus();
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      inputsRef.current[0]?.focus();
    } finally {
      setResending(false);
    }
  };

  const handleVerify = useCallback(async (e) => {
    e?.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { setError('Please enter all 6 digits.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid verification code.');
      navigate(`/admin/reset-password?token=${encodeURIComponent(data.resetToken)}&email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [otp, email, navigate]);

  /* Auto-submit when all 6 digits filled */
  useEffect(() => {
    if (otp.every((d) => d !== '')) handleVerify();
  }, [otp]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: 'flex', minHeight: '100dvh', fontFamily: '"Inter", sans-serif', overflow: 'hidden' }}>

      {/* ══ LEFT PANEL ══════════════════════════════════════════════ */}
      <div
        style={{ width: '50%', minHeight: '100dvh', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}
        className="admin-login-left"
      >
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url("/images/Golden Garden Wedding Hall.png")', backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(24,31,15,.78) 0%, rgba(30,38,19,.48) 45%, rgba(30,38,19,.08) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(24,31,15,.82) 0%, rgba(24,31,15,.20) 40%, transparent 70%)' }} />

        <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)' }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', width: 'fit-content' }}>
            <img src="/images/mono.png" alt="MEHFIL" style={{ width: '68px', height: '68px', objectFit: 'contain', display: 'block', margin: '0 auto' }} />
            <div style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '40px', fontWeight: 500, color: '#FAF8F1', letterSpacing: '9px', lineHeight: 1, marginTop: '12px', textAlign: 'center' }}>MEHFIL</div>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', fontWeight: 500, letterSpacing: '3.5px', color: '#D9BC7D', marginTop: '7px', textAlign: 'center' }}>BEYOND THE ORDINARY</div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(32px, 6%, 56px) clamp(32px, 8%, 72px)' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(36px, 3.8vw, 60px)', fontWeight: 400, lineHeight: 1.1, color: '#FAF8F1', margin: '0 0 0 0', maxWidth: '560px' }}>
            One step closer to <em style={{ fontStyle: 'italic', color: '#D9BC7D' }}>access.</em>
          </h2>
          <div style={{ width: '62px', height: '2px', background: '#D9BC7D', margin: '30px 0', borderRadius: '2px' }} />
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: 'clamp(14px, 1.2vw, 18px)', lineHeight: 1.65, color: '#E9E7DF', maxWidth: '480px', margin: 0, fontWeight: 400 }}>
            Enter the 6-digit code sent to your email to verify your identity and proceed.
          </p>
          <p style={{ marginTop: '40px', fontSize: '10px', letterSpacing: '2.5px', color: 'rgba(217,188,125,.6)', fontWeight: 500, textTransform: 'uppercase' }}>A Project by ALYR</p>
        </div>
      </div>

      {/* ══ RIGHT PANEL ═════════════════════════════════════════════ */}
      <div
        className="admin-login-right"
        style={{ flex: 1, minHeight: '100dvh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', overflowX: 'hidden' }}
      >
        <div style={{ position: 'fixed', top: 0, bottom: 0, right: 0, width: '50%', backgroundImage: 'url("/images/Elegant Ivory and Gold Wave Border.png")', backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', zIndex: 0, pointerEvents: 'none' }} className="admin-login-right-bg" />

        <div style={{ position: 'relative', zIndex: 1, width: 'clamp(300px, 68%, 560px)', padding: 'clamp(32px, 5vh, 56px) 0' }}>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#E4E9D8', border: '1px solid #D5DEC8', borderRadius: '30px', padding: '10px 24px', marginBottom: '20px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#52633F', flexShrink: 0 }} />
            <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: 600, letterSpacing: '2px', color: '#30462A', textTransform: 'uppercase' }}>Verify Code</span>
          </div>

          <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(42px, 4vw, 64px)', fontWeight: 400, color: '#252821', lineHeight: 1.05, margin: '0 0 14px' }}>
            Check Your Email
          </h1>
          <div style={{ width: '56px', height: '2px', background: 'linear-gradient(90deg, #C5A15E, rgba(197,161,94,.2))', borderRadius: '2px', marginBottom: '16px' }} />
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '15px', fontWeight: 400, color: '#353832', lineHeight: 1.5, marginBottom: '32px' }}>
            We sent a 6-digit code to <strong style={{ color: '#252821' }}>{email || 'your email'}</strong>. Enter it below.
          </p>

          {error && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#FDE7E5', border: '1px solid #F5B8B3', borderRadius: '12px', padding: '14px 18px', marginBottom: '24px' }}>
              <AlertTriangle size={16} style={{ color: '#C62828', flexShrink: 0, marginTop: '1px' }} />
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: '#C62828', lineHeight: 1.5 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* OTP inputs */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }} onPaste={handlePaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputsRef.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  style={{
                    width: '52px', height: '62px',
                    textAlign: 'center', fontSize: '24px', fontWeight: 600,
                    fontFamily: '"Cormorant Garamond", serif',
                    background: '#FAFAF8', border: `1.5px solid ${digit ? '#89945D' : '#D0D2C0'}`,
                    borderRadius: '14px', color: '#252821', outline: 'none',
                    boxShadow: digit ? '0 0 0 3px rgba(137,148,93,.12)' : '0 2px 5px rgba(40,45,25,.06)',
                    transition: 'border-color .2s, box-shadow .2s',
                    caretColor: '#89945D',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = '#89945D'; e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)'; }}
                  onBlur={(e) => { if (!digit) { e.target.style.borderColor = '#D0D2C0'; e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06)'; } }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || otp.some((d) => !d)}
              style={{
                width: '100%', height: '60px',
                background: (loading || otp.some((d) => !d))
                  ? 'linear-gradient(180deg, #7A8450 0%, #515A30 50%, #3A4118 100%)'
                  : 'linear-gradient(180deg, #89945D 0%, #606C39 30%, #414B20 65%, #303713 100%)',
                color: '#FFFFFF', border: '1px solid rgba(164,173,111,.45)', borderRadius: '16px',
                fontSize: '16px', fontWeight: 600, letterSpacing: '2px',
                cursor: (loading || otp.some((d) => !d)) ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                fontFamily: '"Inter", sans-serif', textTransform: 'uppercase',
                boxShadow: '0 8px 22px rgba(48,55,19,.22), inset 0 3px 8px rgba(255,255,255,.10)',
                transition: 'filter .2s, transform .15s',
              }}
              onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.filter = 'brightness(1.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              {loading ? (
                <>
                  <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin .75s linear infinite', flexShrink: 0 }} />
                  Verifying...
                </>
              ) : (
                <>Verify Code <ArrowRight size={17} /></>
              )}
            </button>
          </form>

          {/* Resend */}
          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            {countdown > 0 ? (
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: '#74786D' }}>
                Resend code in <strong style={{ color: '#52633F' }}>{countdown}s</strong>
              </span>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: '#52633F', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
            )}
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <a href="/admin/forgot-password" style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', color: '#7E8956', textDecoration: 'none', letterSpacing: '0.5px' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#414B20'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#7E8956'; }}>
              ← Back to Forgot Password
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
