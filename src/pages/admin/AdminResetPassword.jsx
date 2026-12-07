import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react';

/* ── Shared input style ───────────────────────────────────────── */
const inputBase = {
  width: '100%',
  height: '54px',
  background: '#FAFAF8',
  border: '1px solid #D0D2C0',
  borderRadius: '14px',
  color: '#252821',
  fontSize: '16px',
  padding: '0 52px 0 18px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif',
  transition: 'border-color .2s, box-shadow .2s',
  boxShadow: '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)',
};

/* ── Password strength ────────────────────────────────────────── */
function getStrength(pw) {
  if (!pw) return { level: 0, label: '', color: '#D0D2C0' };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 2) return { level: 1, label: 'Weak',   color: '#E05252' };
  if (score <= 3) return { level: 2, label: 'Medium', color: '#D9A843' };
  return               { level: 3, label: 'Strong',  color: '#52633F' };
}

export default function AdminResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email      = searchParams.get('email')      || '';
  const resetToken = searchParams.get('token')      || '';

  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew]                 = useState(false);
  const [showConfirm, setShowConfirm]         = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState('');
  const [success, setSuccess]                 = useState(false);

  const strength = useMemo(() => getStrength(newPassword), [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (strength.level < 2) { setError('Please choose a stronger password.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Password reset failed.');
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
            Create a new <em style={{ fontStyle: 'italic', color: '#D9BC7D' }}>password.</em>
          </h2>
          <div style={{ width: '62px', height: '2px', background: '#D9BC7D', margin: '30px 0', borderRadius: '2px' }} />
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: 'clamp(14px, 1.2vw, 18px)', lineHeight: 1.65, color: '#E9E7DF', maxWidth: '480px', margin: 0, fontWeight: 400 }}>
            Choose a strong password to secure your MEHFIL administration suite.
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
            <Lock size={14} style={{ color: '#30462A' }} />
            <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: 600, letterSpacing: '2px', color: '#30462A', textTransform: 'uppercase' }}>New Password</span>
          </div>

          <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: 'clamp(42px, 4vw, 64px)', fontWeight: 400, color: '#252821', lineHeight: 1.05, margin: '0 0 14px' }}>
            Reset Password
          </h1>
          <div style={{ width: '56px', height: '2px', background: 'linear-gradient(90deg, #C5A15E, rgba(197,161,94,.2))', borderRadius: '2px', marginBottom: '16px' }} />

          {success ? (
            /* ── Success state ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#EBF5E9', border: '1px solid #B2D1A8', borderRadius: '14px', padding: '16px 20px', width: '100%', boxSizing: 'border-box' }}>
                <CheckCircle size={22} style={{ color: '#52633F', flexShrink: 0 }} />
                <div>
                  <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '15px', fontWeight: 600, color: '#30462A', margin: '0 0 4px' }}>Password Reset Successfully</p>
                  <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: '#52633F', margin: 0, lineHeight: 1.4 }}>Your password has been updated. You can now sign in with your new credentials.</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/admin/login')}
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
                Return to Sign In <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            <>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '17px', fontWeight: 400, color: '#353832', lineHeight: 1.5, marginBottom: error ? '20px' : '28px' }}>
                Enter your new password below.
              </p>

              {error && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#FDE7E5', border: '1px solid #F5B8B3', borderRadius: '12px', padding: '14px 18px', marginBottom: '24px' }}>
                  <AlertTriangle size={16} style={{ color: '#C62828', flexShrink: 0, marginTop: '1px' }} />
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '14px', color: '#C62828', lineHeight: 1.5 }}>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* New password */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, letterSpacing: '1.5px', color: '#30462A', marginBottom: '9px', textTransform: 'uppercase' }}>
                    <Lock size={13} /> New Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                      required
                      autoComplete="new-password"
                      placeholder="Enter new password"
                      style={inputBase}
                      onFocus={(e) => { e.target.style.borderColor = '#89945D'; e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#D0D2C0'; e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)'; }}
                    />
                    <button type="button" onClick={() => setShowNew((p) => !p)} aria-label={showNew ? 'Hide password' : 'Show password'}
                      style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#74786D', display: 'flex', alignItems: 'center', padding: 0 }}>
                      {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {newPassword && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                        {[1, 2, 3].map((lvl) => (
                          <div key={lvl} style={{ flex: 1, height: '3px', borderRadius: '2px', background: strength.level >= lvl ? strength.color : '#E5E7D8', transition: 'background .3s' }} />
                        ))}
                      </div>
                      <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                    </div>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, letterSpacing: '1.5px', color: '#30462A', marginBottom: '9px', textTransform: 'uppercase' }}>
                    <Lock size={13} /> Confirm Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                      required
                      autoComplete="new-password"
                      placeholder="Confirm new password"
                      style={{ ...inputBase, borderColor: confirmPassword && confirmPassword !== newPassword ? '#E05252' : undefined }}
                      onFocus={(e) => { e.target.style.borderColor = '#89945D'; e.target.style.boxShadow = '0 0 0 3px rgba(137,148,93,.15)'; }}
                      onBlur={(e) => { e.target.style.borderColor = confirmPassword && confirmPassword !== newPassword ? '#E05252' : '#D0D2C0'; e.target.style.boxShadow = '0 2px 5px rgba(40,45,25,.06), 0 1px 2px rgba(40,45,25,.04)'; }}
                    />
                    <button type="button" onClick={() => setShowConfirm((p) => !p)} aria-label={showConfirm ? 'Hide password' : 'Show password'}
                      style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#74786D', display: 'flex', alignItems: 'center', padding: 0 }}>
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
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
                      Resetting...
                    </>
                  ) : (
                    <>Reset Password <ArrowRight size={17} /></>
                  )}
                </button>
              </form>

              <div style={{ marginTop: '28px', textAlign: 'center' }}>
                <a href="/admin/login" style={{ fontFamily: '"Inter", sans-serif', fontSize: '12px', color: '#7E8956', textDecoration: 'none', letterSpacing: '0.5px' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#414B20'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#7E8956'; }}>
                  ← Return to Sign In
                </a>
              </div>
            </>
          )}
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
