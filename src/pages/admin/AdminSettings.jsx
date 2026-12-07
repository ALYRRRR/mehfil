import React, { useState, useRef } from 'react';
import { Lock, Mail, User, Eye, EyeOff, Save, Camera } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import toast from 'react-hot-toast';

const C = { cardBg:'#FAFAF7', border:'#E9EDE5', text:'#252821', muted:'#74786D', accent:'#52633F', gold:'#C9AB6D' };
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Section({ title, icon: Icon, children }) {
  return (
    <div style={{ background: C.cardBg, border: `1px solid ${C.border}`, borderRadius: '16px', overflow: 'hidden', marginBottom: '20px', boxShadow: '0 2px 8px rgba(72,59,35,.05)' }}>
      <div style={{ padding: '18px 24px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Icon size={15} style={{ color: C.accent }} />
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, fontFamily: '"Inter", sans-serif' }}>{title}</h3>
      </div>
      <div style={{ padding: '24px' }}>{children}</div>
    </div>
  );
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ marginBottom: '18px' }}>
      <label style={{ display: 'block', fontSize: '11px', letterSpacing: '1px', color: C.muted, marginBottom: '7px', fontWeight: 600, textTransform: 'uppercase', fontFamily: '"Inter", sans-serif' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={type === 'password' && !show ? 'password' : 'text'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%', height: '48px',
            padding: type === 'password' ? '0 48px 0 16px' : '0 16px',
            border: `1px solid ${C.border}`, borderRadius: '12px',
            fontSize: '14px', color: C.text, background: '#fff',
            outline: 'none', boxSizing: 'border-box',
            fontFamily: '"Inter", sans-serif',
            transition: 'border-color .2s, box-shadow .2s',
          }}
          onFocus={(e) => { e.target.style.borderColor = C.accent; e.target.style.boxShadow = '0 0 0 3px rgba(82,99,63,.12)'; }}
          onBlur={(e) => { e.target.style.borderColor = C.border; e.target.style.boxShadow = 'none'; }}
        />
        {type === 'password' && (
          <button type="button" onClick={() => setShow(!show)}
            style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, display: 'flex', alignItems: 'center' }}>
            {show ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
    </div>
  );
}

function SaveBtn({ loading, label = 'Save Changes' }) {
  return (
    <button type="submit" disabled={loading}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        padding: '11px 24px',
        background: loading ? '#7A8450' : 'linear-gradient(180deg,#89945D 0%,#606C39 30%,#414B20 65%,#303713 100%)',
        border: 'none', borderRadius: '12px', color: '#fff',
        fontSize: '13px', cursor: loading ? 'not-allowed' : 'pointer',
        fontWeight: 600, fontFamily: '"Inter", sans-serif',
        boxShadow: '0 4px 12px rgba(48,55,19,.2)',
        transition: 'filter .2s',
      }}
      onMouseEnter={(e) => { if (!loading) e.currentTarget.style.filter = 'brightness(1.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; }}
    >
      {loading
        ? <><div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin .75s linear infinite' }} /> Saving…</>
        : <><Save size={14} /> {label}</>
      }
    </button>
  );
}

export default function AdminSettings() {
  const { adminUser, getAuthHeaders } = useAdminAuth();

  /* Profile */
  const [name, setName]             = useState(adminUser?.name  || '');
  const [email, setEmail]           = useState(adminUser?.email || '');
  const [avatarPreview, setPreview] = useState(adminUser?.avatar || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const fileRef = useRef(null);

  /* Password */
  const [curPw, setCurPw]   = useState('');
  const [newPw, setNewPw]   = useState('');
  const [confPw, setConfPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  /* Pick avatar file */
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5 MB'); return; }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  /* Save profile */
  const saveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setSavingProfile(true);
    try {
      let avatarUrl = adminUser?.avatar || '';

      /* Upload avatar: convert to base64 and send to backend */
      if (avatarFile) {
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target.result);
          reader.readAsDataURL(avatarFile);
        });
        try {
          const upRes = await fetch(`${API_BASE}/api/admin/upload-avatar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ avatar: base64 }),
          });
          if (upRes.ok) {
            const upJson = await upRes.json();
            avatarUrl = upJson.data?.url || base64;
          } else {
            avatarUrl = base64;
          }
        } catch {
          avatarUrl = base64;
        }
      }

      const res = await fetch(`${API_BASE}/api/admin/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), avatar: avatarUrl }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        /* Persist slim update in localStorage */
        const slim = { ...adminUser, name: name.trim(), email: email.trim().toLowerCase(), avatar: avatarUrl };
        try { localStorage.setItem('mehfil_admin_user', JSON.stringify(slim)); } catch {}
        toast.success('Profile updated!');
        setAvatarFile(null);
      } else {
        toast.error(json.message || 'Failed to update profile');
      }
    } catch {
      /* Backend offline — update localStorage only */
      const slim = { ...adminUser, name: name.trim() };
      try { localStorage.setItem('mehfil_admin_user', JSON.stringify(slim)); } catch {}
      toast.success('Saved locally (backend offline)');
    } finally {
      setSavingProfile(false);
    }
  };

  /* Change password */
  const changePassword = async (e) => {
    e.preventDefault();
    if (!curPw) { toast.error('Enter your current password'); return; }
    if (newPw.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    if (newPw !== confPw) { toast.error('Passwords do not match'); return; }
    setSavingPw(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Password changed! Please log in again.');
        setCurPw(''); setNewPw(''); setConfPw('');
      } else {
        toast.error(json.message || 'Failed to change password');
      }
    } catch {
      toast.error('Could not reach server. Please try again.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: C.text, maxWidth: '660px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 600, letterSpacing: '-0.02em', fontFamily: '"Playfair Display", serif', color: 'var(--heading)' }}>Settings</h1>
        <p style={{ margin: '5px 0 0', fontSize: '14px', color: C.muted }}>Manage your admin account and preferences</p>
      </div>

      {/* ── Profile ── */}
      <Section title="Profile" icon={User}>
        <form onSubmit={saveProfile}>
          {/* Avatar upload */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                overflow: 'hidden', border: `2px solid ${C.border}`,
                background: 'linear-gradient(135deg,#89945D,#414B20)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '28px', fontWeight: 700, color: '#fff' }}>{(name || 'A').charAt(0).toUpperCase()}</span>
                }
              </div>
              <button type="button" onClick={() => fileRef.current?.click()}
                style={{ position: 'absolute', bottom: 0, right: 0, width: '26px', height: '26px', borderRadius: '50%', background: C.accent, border: '2px solid #fff', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                title="Change photo"
              >
                <Camera size={12} color="#fff" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px', color: C.text }}>{name || 'Admin'}</div>
              <div style={{ fontSize: '12px', color: C.muted, marginTop: '3px' }}>{adminUser?.role || 'Admin'}</div>
              <button type="button" onClick={() => fileRef.current?.click()}
                style={{ marginTop: '8px', fontSize: '12px', color: C.accent, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontFamily: '"Inter", sans-serif' }}>
                Change profile photo
              </button>
            </div>
          </div>

          <Field label="Display Name"   value={name}  onChange={(e) => setName(e.target.value)}  placeholder="Your name" />
          <Field label="Email Address"  value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@mehfilevents.com" />
          <SaveBtn loading={savingProfile} label="Save Profile" />
        </form>
      </Section>

      {/* ── Security ── */}
      <Section title="Security — Change Password" icon={Lock}>
        <form onSubmit={changePassword}>
          <Field label="Current Password"      type="password" value={curPw}  onChange={(e) => setCurPw(e.target.value)}  placeholder="Your current password" />
          <Field label="New Password"           type="password" value={newPw}  onChange={(e) => setNewPw(e.target.value)}  placeholder="Minimum 6 characters" />
          <Field label="Confirm New Password"   type="password" value={confPw} onChange={(e) => setConfPw(e.target.value)} placeholder="Repeat new password" />
          <SaveBtn loading={savingPw} label="Change Password" />
        </form>
      </Section>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
