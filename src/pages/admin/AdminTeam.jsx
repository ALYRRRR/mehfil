import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { UsersRound, Plus, Edit2, Trash2, Eye, EyeOff, X, AlertTriangle, RefreshCw, Shield } from 'lucide-react';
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
  fontFamily: '"Inter", sans-serif',
};
const btnPrimary = { display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff' };
const btnOutline = { display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '13px' };
const btnDanger  = { display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px' };

const ACCESS_LEVELS = ['admin', 'manager', 'coordinator', 'viewer'];
const ALL_PERMISSIONS = ['dashboard', 'bookings', 'inquiries', 'clients', 'services', 'packages', 'portfolio', 'deals', 'reviews', 'notifications', 'activity-logs', 'appearance', 'settings', 'team'];
const ACCESS_COLORS = { admin: '#dc2626', manager: '#7c3aed', coordinator: 'var(--olive)', viewer: 'var(--muted)' };

const BLANK = { name: '', role: '', specialty: '', email: '', phone: '', bio: '', avatar: '', accessLevel: 'coordinator', permissions: ['dashboard'], isActive: true, displayOrder: 0 };

function LI({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>{label}</label>
      <input type={type} style={inputS} value={value || ''} onChange={onChange} placeholder={placeholder} />
    </div>
  );
}

function MemberModal({ member, onClose, onSave }) {
  const isEdit = !!member?._id;
  const [form, setForm] = useState({ ...BLANK, ...(member || {}) });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const togglePerm = (perm) => {
    const perms = form.permissions || [];
    set('permissions', perms.includes(perm) ? perms.filter((p) => p !== perm) : [...perms, perm]);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.role.trim()) return toast.error('Role is required');
    setSaving(true); await onSave(form); setSaving(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 24px' }}>
          {isEdit ? 'Edit Team Member' : 'Add Team Member'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LI label="Full Name *" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ayesha Malik" />
          <LI label="Role / Title *" value={form.role} onChange={(e) => set('role', e.target.value)} placeholder="e.g. Lead Scenographer" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LI label="Specialty" value={form.specialty} onChange={(e) => set('specialty', e.target.value)} placeholder="e.g. Spatial Design & Moodboards" />
          <LI label="Email" value={form.email} onChange={(e) => set('email', e.target.value)} type="email" placeholder="member@mehfil.com" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LI label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+966 …" />
          <LI label="Avatar URL" value={form.avatar} onChange={(e) => set('avatar', e.target.value)} placeholder="/images/team/…" />
        </div>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Bio</label>
          <textarea style={{ ...inputS, height: '80px', resize: 'vertical', lineHeight: 1.6 }} value={form.bio || ''} onChange={(e) => set('bio', e.target.value)} placeholder="Short bio for public display…" />
        </div>

        {/* Access Level */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '8px' }}>Access Level</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {ACCESS_LEVELS.map((level) => (
              <button key={level} onClick={() => set('accessLevel', level)} type="button" style={{ padding: '7px 16px', borderRadius: '20px', border: `1px solid ${form.accessLevel === level ? ACCESS_COLORS[level] : 'var(--border)'}`, background: form.accessLevel === level ? ACCESS_COLORS[level] : 'var(--pearl)', color: form.accessLevel === level ? '#fff' : 'var(--text)', fontFamily: '"Inter",sans-serif', fontSize: '12px', fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize' }}>
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '8px' }}>Page Permissions</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
            {ALL_PERMISSIONS.map((perm) => {
              const active = (form.permissions || []).includes(perm);
              return (
                <button key={perm} onClick={() => togglePerm(perm)} type="button" style={{ padding: '5px 12px', borderRadius: '20px', border: `1px solid ${active ? 'var(--olive)' : 'var(--border)'}`, background: active ? 'rgba(80,88,44,.12)' : 'var(--pearl)', color: active ? 'var(--olive)' : 'var(--muted)', fontFamily: '"Inter",sans-serif', fontSize: '11px', fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize' }}>
                  {perm.replace('-', ' ')}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" id="tm-active" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} style={{ width: '15px', height: '15px', accentColor: 'var(--olive)' }} />
            <label htmlFor="tm-active" style={{ fontSize: '13px', color: 'var(--text)', cursor: 'pointer' }}>Active member</label>
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Display Order</label>
            <input type="number" style={{ ...inputS, padding: '8px 12px' }} value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnOutline}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btnPrimary, opacity: saving ? .7 : 1 }}>
            {saving ? 'Saving…' : (isEdit ? 'Update Member' : 'Add Member')}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ member, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '400px', padding: '32px', textAlign: 'center' }}>
        <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', margin: '0 0 8px', color: 'var(--heading)' }}>Remove Team Member?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 24px' }}><strong style={{ color: 'var(--heading)' }}>{member?.name}</strong> will be permanently removed.</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onClose} style={btnOutline}>Cancel</button>
          <button onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }} disabled={busy} style={{ ...btnDanger, opacity: busy ? .7 : 1 }}>
            {busy ? 'Removing…' : 'Yes, Remove'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminTeam() {
  const { getAuthHeaders } = useAdminAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [modal, setModal]     = useState(null);
  const [deleteTarget, setDT] = useState(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/team', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) setMembers(json.data || []);
      else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const handleSave = async (form) => {
    const isEdit = !!form._id;
    try {
      const res  = await fetch(isEdit ? `/api/team/${form._id}` : '/api/team', { method: isEdit ? 'PUT' : 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success(isEdit ? 'Member updated!' : 'Member added!');
      setModal(null); fetchMembers();
    } catch (e) { toast.error(e.message || 'Could not save'); }
  };

  const handleDelete = async () => {
    try {
      const res  = await fetch(`/api/team/${deleteTarget._id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Member removed');
      setDT(null);
      setMembers((p) => p.filter((m) => m._id !== deleteTarget._id));
    } catch (e) { toast.error(e.message || 'Could not delete'); }
  };

  const toggleActive = async (member) => {
    try {
      const res  = await fetch(`/api/team/${member._id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ ...member, isActive: !member.isActive }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setMembers((p) => p.map((m) => m._id === member._id ? { ...m, isActive: !m.isActive } : m));
      toast.success(`Member ${!member.isActive ? 'activated' : 'deactivated'}`);
    } catch (e) { toast.error(e.message || 'Error'); }
  };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Team & Access</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>{members.length} team members — manage roles and permissions</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchMembers} style={btnOutline}><RefreshCw size={13} /> Refresh</button>
          <button onClick={() => setModal({ mode: 'create' })} style={btnPrimary}><Plus size={15} /> Add Member</button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading team…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchMembers} style={btnPrimary}><RefreshCw size={14} /> Retry</button>
        </div>
      ) : members.length === 0 ? (
        <div style={{ ...card, padding: '56px', textAlign: 'center' }}>
          <UsersRound size={40} color="var(--gold)" style={{ marginBottom: '14px', opacity: .6 }} />
          <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--heading)', margin: '0 0 16px' }}>No team management data yet.</p>
          <button onClick={() => setModal({ mode: 'create' })} style={btnPrimary}><Plus size={14} /> Add First Member</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {members.map((m) => (
            <div key={m._id} style={{ ...card, padding: '20px', display: 'flex', flexDirection: 'column', gap: '0' }}>
              {/* Avatar + info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--grad-active)', display: 'grid', placeItems: 'center', flexShrink: 0, overflow: 'hidden' }}>
                  {m.avatar ? <img src={m.avatar} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontFamily: '"Playfair Display",serif', fontSize: '18px', fontWeight: 700, color: '#fff' }}>{m.name?.[0]?.toUpperCase()}</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: 'var(--heading)', fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--gold)', marginTop: '1px' }}>{m.role}</div>
                </div>
                <span style={{ fontSize: '10px', fontWeight: 700, background: `${ACCESS_COLORS[m.accessLevel]}20`, color: ACCESS_COLORS[m.accessLevel], padding: '3px 8px', borderRadius: '20px', textTransform: 'capitalize', flexShrink: 0 }}>
                  {m.accessLevel}
                </span>
              </div>

              {m.specialty && <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '0 0 10px', lineHeight: 1.5 }}>{m.specialty}</p>}

              {/* Permissions preview */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
                {(m.permissions || []).slice(0, 5).map((p) => (
                  <span key={p} style={{ fontSize: '10px', background: 'rgba(80,88,44,.08)', color: 'var(--olive)', padding: '2px 7px', borderRadius: '20px', textTransform: 'capitalize' }}>{p.replace('-', ' ')}</span>
                ))}
                {(m.permissions?.length || 0) > 5 && <span style={{ fontSize: '10px', color: 'var(--muted)' }}>+{m.permissions.length - 5} more</span>}
              </div>

              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: m.isActive ? '#5A9E4A' : 'var(--muted)', flexShrink: 0 }} />
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{m.isActive ? 'Active' : 'Inactive'}</span>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '7px', marginTop: 'auto' }}>
                <button onClick={() => setModal({ mode: 'edit', member: m })} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', border: 'none', background: 'linear-gradient(180deg,#89945D 0%,#53602F 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  <Edit2 size={11} /> Edit
                </button>
                <button onClick={() => toggleActive(m)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer' }}>
                  {m.isActive ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
                <button onClick={() => setDT(m)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer' }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <MemberModal member={modal.mode === 'edit' ? modal.member : null} onClose={() => setModal(null)} onSave={handleSave} />}
      {deleteTarget && <ConfirmModal member={deleteTarget} onClose={() => setDT(null)} onConfirm={handleDelete} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
