import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Palette, Save, Upload, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};
const inputS = {
  width: '100%', background: '#FAFAF8', border: '1px solid #D0D2C0',
  borderRadius: '12px', color: '#252821', fontSize: '14px',
  padding: '11px 16px', outline: 'none', boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif', transition: 'border-color .2s',
};
const textareaS = { ...{}, width: '100%', background: '#FAFAF8', border: '1px solid #D0D2C0', borderRadius: '12px', color: '#252821', fontSize: '14px', padding: '11px 16px', outline: 'none', boxSizing: 'border-box', fontFamily: '"Inter", sans-serif', resize: 'vertical', minHeight: '90px', lineHeight: 1.6 };
const label = { fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px', letterSpacing: '.2px' };

const DEFAULTS = {
  loginBgLeft:          '/images/Golden Garden Wedding Hall.png',
  loginWelcomeHeading:  'Welcome Back',
  loginDescription:     'Sign in to access the MEHFIL administration suite.',
  loginPromoHeading:    'Where extraordinary events are born.',
  loginPromoText:       'The private administrative suite for MEHFIL — your comprehensive platform for managing luxury events, bookings, clients, and experiences.',
  siteTagline:          'BEYOND THE ORDINARY',
  heroHeading:          'Extraordinary Events, Beautifully Curated.',
  heroSubheading:       'From intimate gatherings to grand celebrations, Mehfil turns your vision into unforgettable experiences.',
  footerCopyright:      `© ${new Date().getFullYear()} MEHFIL. All rights reserved.`,
};

function Section({ title, children }) {
  return (
    <div style={{ ...card, padding: '28px', marginBottom: '20px' }}>
      <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '17px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 20px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>{title}</h3>
      {children}
    </div>
  );
}

export default function AdminAppearance() {
  const { getAuthHeaders } = useAdminAuth();
  const [form, setForm]     = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState(null);
  const loginImgInputRef      = useRef(null);

  const fetchAppearance = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/appearance', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success && json.data) setForm({ ...DEFAULTS, ...json.data });
      else if (!json.success) throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') {
        // Fall back to defaults silently — appearance doc may not exist yet
        setError(null);
      }
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchAppearance(); }, [fetchAppearance]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res  = await fetch('/api/appearance', { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to save');
      toast.success('Appearance settings saved!');
    } catch (e) {
      toast.error(e.message || 'Could not save settings');
    } finally { setSaving(false); }
  };

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleLoginImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image must be under 5 MB');
    }
    const reader = new FileReader();
    reader.onload = () => {
      set('loginBgLeft', reader.result);
      toast.success('Login image loaded! Click Save Changes to apply.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)', maxWidth: '800px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Appearance</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>Customize text and copy throughout the MEHFIL platform</p>
        </div>
        <button onClick={handleSave} disabled={saving || loading} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff', opacity: (saving || loading) ? .7 : 1 }}>
          <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading settings…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <>
          {/* Admin Login Panel */}
          <Section title="Admin Login Page">
            <div style={{ marginBottom: '18px' }}>
              <label style={label}>Login Page Background Image</label>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{
                  width: '120px', height: '74px', borderRadius: '12px', overflow: 'hidden',
                  border: '1px solid var(--border)', background: '#E9EDE5', flexShrink: 0,
                }}>
                  <img
                    src={form.loginBgLeft || '/images/Golden Garden Wedding Hall.png'}
                    alt="Login background preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    style={inputS}
                    value={form.loginBgLeft || ''}
                    onChange={(e) => set('loginBgLeft', e.target.value)}
                    placeholder="/images/Golden Garden Wedding Hall.png or https://..."
                  />
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <input
                      ref={loginImgInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLoginImageUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      onClick={() => loginImgInputRef.current?.click()}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '8px 14px', borderRadius: '10px', border: '1px solid #C8D4B8',
                        background: '#FAFAF7', color: '#52633F', fontSize: '12px', fontWeight: 600,
                        cursor: 'pointer', fontFamily: '"Inter", sans-serif',
                      }}
                    >
                      <Upload size={13} /> Change Login Image
                    </button>
                    <button
                      type="button"
                      onClick={() => set('loginBgLeft', '/images/Golden Garden Wedding Hall.png')}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '8px 14px', borderRadius: '10px', border: '1px solid var(--border)',
                        background: 'transparent', color: 'var(--muted)', fontSize: '12px', fontWeight: 500,
                        cursor: 'pointer', fontFamily: '"Inter", sans-serif',
                      }}
                    >
                      <RotateCcw size={13} /> Reset Default
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={label}>Welcome Heading</label>
                <input style={inputS} value={form.loginWelcomeHeading} onChange={(e) => set('loginWelcomeHeading', e.target.value)} placeholder="Welcome Back" />
              </div>
              <div>
                <label style={label}>Promo Panel Heading</label>
                <input style={inputS} value={form.loginPromoHeading} onChange={(e) => set('loginPromoHeading', e.target.value)} placeholder="Where extraordinary events are born." />
              </div>
            </div>
            <div style={{ marginBottom: '14px' }}>
              <label style={label}>Sign-In Description</label>
              <input style={inputS} value={form.loginDescription} onChange={(e) => set('loginDescription', e.target.value)} placeholder="Sign in to access the MEHFIL administration suite." />
            </div>
            <div>
              <label style={label}>Promo Panel Body Text</label>
              <textarea style={textareaS} value={form.loginPromoText} onChange={(e) => set('loginPromoText', e.target.value)} />
            </div>
          </Section>

          {/* Homepage */}
          <Section title="Homepage Copy">
            <div style={{ marginBottom: '14px' }}>
              <label style={label}>Site Tagline</label>
              <input style={inputS} value={form.siteTagline} onChange={(e) => set('siteTagline', e.target.value)} placeholder="BEYOND THE ORDINARY" />
            </div>
            <div style={{ marginBottom: '14px' }}>
              <label style={label}>Hero Heading</label>
              <input style={inputS} value={form.heroHeading} onChange={(e) => set('heroHeading', e.target.value)} placeholder="Extraordinary Events, Beautifully Curated." />
            </div>
            <div>
              <label style={label}>Hero Sub-Heading</label>
              <textarea style={{ ...textareaS, minHeight: '70px' }} value={form.heroSubheading} onChange={(e) => set('heroSubheading', e.target.value)} />
            </div>
          </Section>

          {/* Footer */}
          <Section title="Footer">
            <div>
              <label style={label}>Copyright Text</label>
              <input style={inputS} value={form.footerCopyright} onChange={(e) => set('footerCopyright', e.target.value)} />
            </div>
          </Section>

          {/* Brand Colors info */}
          <div style={{ ...card, padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <Palette size={16} color="var(--gold)" />
              <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '15px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>MEHFIL Brand Palette</h3>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { name: 'Pearl White', hex: '#FAFAF7' },
                { name: 'Warm Ivory', hex: '#F5F3EC' },
                { name: 'Light Sage', hex: '#E9EDE5' },
                { name: 'Olive Green', hex: '#52633F' },
                { name: 'Dark Olive', hex: '#303B24' },
                { name: 'Champagne Gold', hex: '#C5A66B' },
              ].map(({ name, hex }) => (
                <div key={hex} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,.03)', borderRadius: '10px', padding: '8px 12px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: hex, border: '1px solid rgba(0,0,0,.08)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--heading)' }}>{name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--muted)', fontFamily: 'monospace' }}>{hex}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
