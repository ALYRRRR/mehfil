import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Package, Plus, Edit2, Trash2, Eye, EyeOff, X, AlertTriangle, RefreshCw, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};
const btn = (v = 'primary') => ({
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: v === 'sm' ? '7px 14px' : '11px 22px',
  borderRadius: '12px', border: 'none', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 600,
  fontSize: v === 'sm' ? '12px' : '13px', transition: 'opacity .2s',
  ...(v === 'primary' || v === 'sm' ? {
    background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff',
  } : v === 'danger' ? {
    background: 'rgba(220,38,38,.08)', color: '#dc2626', border: '1px solid rgba(220,38,38,.25)',
  } : { background: 'var(--pearl)', color: 'var(--text)', border: '1px solid var(--border)' }),
});
const inputS = {
  width: '100%', background: '#FAFAF8', border: '1px solid #D0D2C0',
  borderRadius: '12px', color: '#252821', fontSize: '14px',
  padding: '11px 16px', outline: 'none', boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif',
};

const BLANK_PKG = {
  name: '', tagline: '', description: '',
  startingPrice: '', priceNote: '',
  features: [], highlights: [],
  badge: '', displayOrder: 0,
  isActive: true, isFeatured: false,
  image: '',
};

function PackageModal({ pkg, onClose, onSave }) {
  const [form, setForm] = useState({ ...BLANK_PKG, ...(pkg || {}) });
  const [saving, setSaving] = useState(false);
  const [featureInput, setFI] = useState('');
  const [highlightInput, setHI] = useState('');

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const addFeature = () => {
    if (featureInput.trim()) { set('features', [...(form.features || []), featureInput.trim()]); setFI(''); }
  };
  const addHighlight = () => {
    if (highlightInput.trim()) { set('highlights', [...(form.highlights || []), highlightInput.trim()]); setHI(''); }
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Package name is required');
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 24px' }}>
          {pkg ? 'Edit Package' : 'New Package'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Package Name *</label>
            <input style={inputS} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. The Sovereign Mehfil" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Tagline</label>
            <input style={inputS} value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Short subtitle" />
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Description</label>
          <textarea style={{ ...inputS, height: '90px', resize: 'vertical', lineHeight: 1.6 }} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Starting Price</label>
            <input style={inputS} value={form.startingPrice} onChange={(e) => set('startingPrice', e.target.value)} placeholder="From $18,000" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Price Note</label>
            <input style={inputS} value={form.priceNote} onChange={(e) => set('priceNote', e.target.value)} placeholder="Up to 80 Guests" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Badge</label>
            <input style={inputS} value={form.badge} onChange={(e) => set('badge', e.target.value)} placeholder="Most Popular" />
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Image URL</label>
          <input style={inputS} value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="/images/package-cover.jpg" />
        </div>

        {/* Features */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Features / Inclusions</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input style={{ ...inputS, flex: 1 }} value={featureInput} onChange={(e) => setFI(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())} placeholder="e.g. Floral Arch Design" />
            <button onClick={addFeature} style={{ ...btn('outline'), padding: '11px 16px' }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {(form.features || []).map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(80,88,44,.06)', borderRadius: '8px', padding: '7px 12px' }}>
                <span style={{ flex: 1, fontSize: '12px', color: 'var(--text)' }}>✓ {f}</span>
                <button onClick={() => set('features', form.features.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0 }}><X size={12} /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Highlights */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Highlights (bullets shown on card)</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input style={{ ...inputS, flex: 1 }} value={highlightInput} onChange={(e) => setHI(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())} placeholder="e.g. Venue Coordination" />
            <button onClick={addHighlight} style={{ ...btn('outline'), padding: '11px 16px' }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(form.highlights || []).map((h, i) => (
              <span key={i} style={{ background: 'rgba(197,166,107,.12)', color: 'var(--gold)', fontSize: '12px', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {h} <button onClick={() => set('highlights', form.highlights.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0, lineHeight: 1 }}><X size={11} /></button>
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '20px', marginBottom: '28px' }}>
          {[
            { id: 'pkg-active', key: 'isActive', label: 'Active (visible on website)' },
            { id: 'pkg-featured', key: 'isFeatured', label: 'Featured (highlighted)' },
          ].map(({ id, key, label }) => (
            <label key={id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" id={id} checked={form[key]} onChange={(e) => set(key, e.target.checked)} style={{ width: '15px', height: '15px', accentColor: 'var(--olive)' }} />
              <span style={{ fontSize: '13px', color: 'var(--text)' }}>{label}</span>
            </label>
          ))}
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>Order</label>
            <input type="number" style={{ ...inputS, width: '80px', padding: '8px 12px' }} value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btn('outline')}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btn('primary'), opacity: saving ? .7 : 1 }}>
            {saving ? 'Saving…' : (pkg ? 'Update Package' : 'Create Package')}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ item, label, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '400px', padding: '32px', textAlign: 'center' }}>
        <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', margin: '0 0 8px', color: 'var(--heading)' }}>Delete Package?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 24px' }}><strong style={{ color: 'var(--heading)' }}>{item?.name}</strong> will be permanently removed.</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onClose} style={btn('outline')}>Cancel</button>
          <button onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }} disabled={busy} style={{ ...btn('danger'), opacity: busy ? .7 : 1 }}>
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPackages() {
  const { getAuthHeaders } = useAdminAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [modal, setModal]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchPackages = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/packages/admin/all', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) setPackages(json.data || []);
      else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchPackages(); }, [fetchPackages]);

  const handleSave = async (form) => {
    const isEdit = !!form._id;
    const url = isEdit ? `/api/packages/${form._id}` : '/api/packages';
    try {
      const res  = await fetch(url, { method: isEdit ? 'PUT' : 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success(isEdit ? 'Package updated!' : 'Package created!');
      setModal(null);
      fetchPackages();
    } catch (e) { toast.error(e.message || 'Could not save'); }
  };

  const handleDelete = async () => {
    try {
      const res  = await fetch(`/api/packages/${deleteTarget._id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Package deleted');
      setDeleteTarget(null);
      setPackages((p) => p.filter((pkg) => pkg._id !== deleteTarget._id));
    } catch (e) { toast.error(e.message || 'Could not delete'); }
  };

  const toggleActive = async (pkg) => {
    try {
      const res  = await fetch(`/api/packages/${pkg._id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ ...pkg, isActive: !pkg.isActive }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setPackages((p) => p.map((x) => x._id === pkg._id ? { ...x, isActive: !x.isActive } : x));
      toast.success(`Package ${!pkg.isActive ? 'activated' : 'deactivated'}`);
    } catch (e) { toast.error(e.message || 'Error'); }
  };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Packages</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>View and manage MEHFIL offering packages — {packages.length} total</p>
        </div>
        <button onClick={() => setModal({ mode: 'create' })} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff' }}>
          <Plus size={15} /> New Package
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading packages…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchPackages} style={btn('primary')}><RefreshCw size={14} /> Retry</button>
        </div>
      ) : packages.length === 0 ? (
        <div style={{ ...card, padding: '56px', textAlign: 'center' }}>
          <Package size={40} color="var(--gold)" style={{ marginBottom: '14px', opacity: .6 }} />
          <p style={{ fontSize: '15px', color: 'var(--heading)', margin: '0 0 16px' }}>No packages yet.</p>
          <button onClick={() => setModal({ mode: 'create' })} style={btn('primary')}><Plus size={14} /> Create First Package</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '18px' }}>
          {packages.map((pkg) => (
            <div key={pkg._id} style={{ ...card, padding: '22px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  {pkg.badge && <span style={{ fontSize: '10px', fontWeight: 700, background: 'var(--grad-active)', color: '#fff', padding: '3px 10px', borderRadius: '20px', letterSpacing: '.5px', display: 'inline-block', marginBottom: '6px' }}>{pkg.badge}</span>}
                  <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '16px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>{pkg.name}</h3>
                  {pkg.tagline && <p style={{ fontSize: '11px', color: 'var(--gold)', margin: '2px 0 0', letterSpacing: '.3px' }}>{pkg.tagline}</p>}
                </div>
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                  {pkg.isFeatured && <Star size={14} color="var(--gold)" fill="var(--gold)" />}
                  <span style={{ fontSize: '10px', fontWeight: 600, background: pkg.isActive ? 'rgba(80,88,44,.12)' : 'rgba(100,100,100,.12)', color: pkg.isActive ? 'var(--olive)' : 'var(--muted)', padding: '3px 8px', borderRadius: '20px' }}>
                    {pkg.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--heading)', marginBottom: '4px', fontFamily: '"Playfair Display", serif' }}>{pkg.startingPrice || '—'}</div>
              {pkg.priceNote && <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>{pkg.priceNote}</div>}
              <p style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: '0 0 14px' }}>{pkg.description || '—'}</p>
              {pkg.features?.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  {pkg.features.slice(0, 3).map((f, i) => (
                    <div key={i} style={{ fontSize: '12px', color: 'var(--text)', padding: '3px 0' }}>✓ {f}</div>
                  ))}
                  {pkg.features.length > 3 && <div style={{ fontSize: '11px', color: 'var(--muted)' }}>+{pkg.features.length - 3} more</div>}
                </div>
              )}
              <div style={{ display: 'flex', gap: '7px' }}>
                <button onClick={() => setModal({ mode: 'edit', pkg })} style={{ ...btn('sm'), flex: 1 }}><Edit2 size={12} /> Edit</button>
                <button onClick={() => toggleActive(pkg)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', fontFamily: '"Inter",sans-serif', fontSize: '12px', cursor: 'pointer' }}>
                  {pkg.isActive ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
                <button onClick={() => setDeleteTarget(pkg)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 12px', borderRadius: '10px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer' }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <PackageModal pkg={modal.mode === 'edit' ? modal.pkg : null} onClose={() => setModal(null)} onSave={handleSave} />}
      {deleteTarget && <ConfirmModal item={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
