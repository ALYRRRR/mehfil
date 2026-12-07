import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  Sparkles, Plus, Edit2, Trash2, Eye, EyeOff,
  X, AlertTriangle, RefreshCw, Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ── Styles ─────────────────────────────────────────────────────── */
const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};
const btn = (variant = 'primary') => ({
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: variant === 'sm' ? '7px 14px' : '11px 22px',
  borderRadius: '12px', border: 'none', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 600,
  fontSize: variant === 'sm' ? '12px' : '13px',
  transition: 'opacity .2s, transform .15s',
  ...(variant === 'primary' || variant === 'sm' ? {
    background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)',
    color: '#fff',
  } : variant === 'danger' ? {
    background: 'rgba(220,38,38,.08)', color: '#dc2626',
    border: '1px solid rgba(220,38,38,.25)',
  } : {
    background: 'var(--pearl)', color: 'var(--text)',
    border: '1px solid var(--border)',
  }),
});
const inputS = {
  width: '100%', background: '#FAFAF8', border: '1px solid #D0D2C0',
  borderRadius: '12px', color: '#252821', fontSize: '14px',
  padding: '11px 16px', outline: 'none', boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif', transition: 'border-color .2s',
};

/* ── Blank service form ─────────────────────────────────────────── */
const BLANK = {
  title: '', slug: '', shortDesc: '', description: '',
  image: '', category: '', guestCapacity: '', typicalTimeline: '',
  startingPrice: '', displayOrder: 0, isActive: true,
  highlights: [], tags: [],
};

function toSlug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/* ── Service Modal ──────────────────────────────────────────────── */
function ServiceModal({ service, onClose, onSave }) {
  const [form, setForm] = useState({ ...BLANK, ...(service || {}) });
  const [saving, setSaving] = useState(false);
  const [highlightInput, setHlInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Title is required');
    if (!form.slug.trim()) return toast.error('Slug is required');
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const addHighlight = () => {
    if (highlightInput.trim()) {
      set('highlights', [...(form.highlights || []), highlightInput.trim()]);
      setHlInput('');
    }
  };
  const removeHighlight = (i) => set('highlights', form.highlights.filter((_, idx) => idx !== i));

  const addTag = () => {
    if (tagInput.trim()) {
      set('tags', [...(form.tags || []), tagInput.trim()]);
      setTagInput('');
    }
  };
  const removeTag = (i) => set('tags', form.tags.filter((_, idx) => idx !== i));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 24px' }}>
          {service ? 'Edit Service' : 'New Service'}
        </h2>

        {/* Title + Slug */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Title *</label>
            <input style={inputS} value={form.title} onChange={(e) => { set('title', e.target.value); if (!service) set('slug', toSlug(e.target.value)); }} placeholder="e.g. Weddings" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Slug *</label>
            <input style={inputS} value={form.slug} onChange={(e) => set('slug', toSlug(e.target.value))} placeholder="e.g. weddings" />
          </div>
        </div>

        {/* Short Desc */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Short Description</label>
          <input style={inputS} value={form.shortDesc} onChange={(e) => set('shortDesc', e.target.value)} placeholder="One-line summary shown on cards" />
        </div>

        {/* Full Description */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Full Description</label>
          <textarea style={{ ...inputS, height: '100px', resize: 'vertical', lineHeight: 1.6 }} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Detailed description…" />
        </div>

        {/* Image + Category */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Image URL / Path</label>
            <input style={inputS} value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="/images/service-wedding.png" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Category</label>
            <input style={inputS} value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. Luxury Events" />
          </div>
        </div>

        {/* Capacity + Timeline + Price */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Guest Capacity</label>
            <input style={inputS} value={form.guestCapacity} onChange={(e) => set('guestCapacity', e.target.value)} placeholder="e.g. 50+ Guests" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Typical Timeline</label>
            <input style={inputS} value={form.typicalTimeline} onChange={(e) => set('typicalTimeline', e.target.value)} placeholder="e.g. 3–6 Months Planning" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Starting Price</label>
            <input style={inputS} value={form.startingPrice} onChange={(e) => set('startingPrice', e.target.value)} placeholder="e.g. From ₨ 180,000" />
          </div>
        </div>

        {/* Display Order + Active */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Display Order</label>
            <input type="number" style={inputS} value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '28px' }}>
            <input type="checkbox" id="svc-active" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} style={{ width: '16px', height: '16px', accentColor: 'var(--olive)' }} />
            <label htmlFor="svc-active" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)', cursor: 'pointer' }}>Active (visible on website)</label>
          </div>
        </div>

        {/* Highlights */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Highlights</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input style={{ ...inputS, flex: 1 }} value={highlightInput} onChange={(e) => setHlInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())} placeholder="Add highlight and press Enter" />
            <button onClick={addHighlight} style={{ ...btn('outline'), padding: '11px 16px' }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(form.highlights || []).map((h, i) => (
              <span key={i} style={{ background: 'rgba(80,88,44,.1)', color: 'var(--olive)', fontSize: '12px', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {h}
                <button onClick={() => removeHighlight(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0, lineHeight: 1 }}><X size={11} /></button>
              </span>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div style={{ marginBottom: '28px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Tags</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input style={{ ...inputS, flex: 1 }} value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Add tag and press Enter" />
            <button onClick={addTag} style={{ ...btn('outline'), padding: '11px 16px' }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(form.tags || []).map((t, i) => (
              <span key={i} style={{ background: 'rgba(197,166,107,.12)', color: 'var(--gold)', fontSize: '12px', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {t}
                <button onClick={() => removeTag(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0, lineHeight: 1 }}><X size={11} /></button>
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btn('outline')}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btn('primary'), opacity: saving ? .7 : 1 }}>
            {saving ? 'Saving…' : (service ? 'Update Service' : 'Create Service')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Delete Confirm Modal ───────────────────────────────────────── */
function DeleteModal({ item, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '420px', padding: '32px', textAlign: 'center' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(220,38,38,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <AlertTriangle size={26} color="#dc2626" />
        </div>
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 8px' }}>Delete Service?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 24px' }}>
          <strong style={{ color: 'var(--heading)' }}>{item?.title}</strong> will be permanently removed.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onClose} style={btn('outline')}>Cancel</button>
          <button onClick={async () => { setDeleting(true); await onConfirm(); setDeleting(false); }} disabled={deleting}
            style={{ ...btn('danger'), opacity: deleting ? .7 : 1 }}>
            {deleting ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN SERVICES — MAIN PAGE
═══════════════════════════════════════════════════════════════ */
export default function AdminServices() {
  const { getAuthHeaders } = useAdminAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [modal, setModal]       = useState(null);  // null | { mode:'create'|'edit', service? }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch]     = useState('');

  /* ── Fetch ─────────────────────────────────────────────────── */
  const fetchServices = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/services/admin/all', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) setServices(json.data || []);
      else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally {
      setLoading(false); clearTimeout(timer);
    }
  }, [getAuthHeaders]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  /* ── Create / Update ────────────────────────────────────────── */
  const handleSave = async (form) => {
    const isEdit = !!form._id;
    const url    = isEdit ? `/api/services/${form._id}` : '/api/services';
    const method = isEdit ? 'PUT' : 'POST';
    try {
      const res  = await fetch(url, { method, headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success(isEdit ? 'Service updated!' : 'Service created!');
      setModal(null);
      fetchServices();
    } catch (e) {
      toast.error(e.message || 'Could not save service');
    }
  };

  /* ── Toggle Active ──────────────────────────────────────────── */
  const toggleActive = async (svc) => {
    try {
      const res  = await fetch(`/api/services/${svc._id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ ...svc, isActive: !svc.isActive }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setServices((prev) => prev.map((s) => s._id === svc._id ? { ...s, isActive: !s.isActive } : s));
      toast.success(`Service ${!svc.isActive ? 'activated' : 'deactivated'}`);
    } catch (e) {
      toast.error(e.message || 'Could not update status');
    }
  };

  /* ── Delete ─────────────────────────────────────────────────── */
  const handleDelete = async () => {
    try {
      const res  = await fetch(`/api/services/${deleteTarget._id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Service deleted');
      setDeleteTarget(null);
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
    } catch (e) {
      toast.error(e.message || 'Could not delete');
    }
  };

  const filtered = services.filter((s) => !search || s.title?.toLowerCase().includes(search.toLowerCase()));

  /* ── Render ─────────────────────────────────────────────────── */
  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Services</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>Manage MEHFIL service offerings — {services.length} total</p>
        </div>
        <button onClick={() => setModal({ mode: 'create' })} style={btn('primary')}>
          <Plus size={15} /> Add Service
        </button>
      </div>

      {/* Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--pearl)', border: '1px solid var(--border)', borderRadius: '10px', padding: '9px 14px', maxWidth: '300px', marginBottom: '20px' }}>
        <Sparkles size={13} style={{ color: 'var(--muted)' }} />
        <input style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--text)', flex: 1 }} placeholder="Search services…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Loading / Error / Grid */}
      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading services…
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchServices} style={btn('primary')}><RefreshCw size={14} /> Retry</button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...card, padding: '56px', textAlign: 'center' }}>
          <Sparkles size={40} color="var(--gold)" style={{ marginBottom: '14px', opacity: .6 }} />
          <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--heading)', margin: '0 0 6px' }}>
            {search ? 'No services match your search.' : 'No services yet.'}
          </p>
          {!search && <button onClick={() => setModal({ mode: 'create' })} style={{ ...btn('primary'), marginTop: '14px' }}><Plus size={14} /> Add First Service</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map((svc) => (
            <div key={svc._id} style={{ ...card, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* Image */}
              <div style={{ height: '130px', background: '#E9EDE5', backgroundImage: svc.image ? `url(${svc.image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', flexShrink: 0 }}>
                {!svc.image && <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}><ImageIcon size={28} color="var(--muted)" /></div>}
                {/* Active badge */}
                <span style={{ position: 'absolute', top: '10px', right: '10px', background: svc.isActive ? 'rgba(80,88,44,.85)' : 'rgba(100,100,100,.75)', color: '#fff', fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '20px', letterSpacing: '.5px' }}>
                  {svc.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              {/* Body */}
              <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, color: 'var(--heading)', fontFamily: '"Playfair Display", serif' }}>{svc.title}</h3>
                <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5, flex: 1 }}>{svc.shortDesc || svc.description || '—'}</p>
                {/* Meta pills */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                  {svc.guestCapacity && <span style={{ fontSize: '11px', background: '#E9EDE5', color: 'var(--olive)', padding: '3px 8px', borderRadius: '20px' }}>{svc.guestCapacity}</span>}
                  {svc.typicalTimeline && <span style={{ fontSize: '11px', background: '#E9EDE5', color: 'var(--olive)', padding: '3px 8px', borderRadius: '20px' }}>{svc.typicalTimeline}</span>}
                </div>
                {/* Actions */}
                <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                  <button onClick={() => setModal({ mode: 'edit', service: svc })} style={btn('sm')}>
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => toggleActive(svc)} style={{ ...btn('outline'), padding: '7px 14px', fontSize: '12px' }}>
                    {svc.isActive ? <EyeOff size={12} /> : <Eye size={12} />}
                    {svc.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => setDeleteTarget(svc)} style={{ ...btn('danger'), padding: '7px 14px', fontSize: '12px' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {modal && (
        <ServiceModal
          service={modal.mode === 'edit' ? modal.service : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteTarget && (
        <DeleteModal item={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
