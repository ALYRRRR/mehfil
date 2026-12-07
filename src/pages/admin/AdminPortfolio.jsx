import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Image, Plus, Edit2, Trash2, Eye, EyeOff, X, AlertTriangle, RefreshCw, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};
const btn = (v = 'primary') => ({
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: v === 'sm' ? '7px 14px' : '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: v === 'sm' ? '12px' : '13px', transition: 'opacity .2s',
  ...(v === 'primary' || v === 'sm' ? { background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff' }
    : v === 'danger' ? { background: 'rgba(220,38,38,.08)', color: '#dc2626', border: '1px solid rgba(220,38,38,.25)' }
    : { background: 'var(--pearl)', color: 'var(--text)', border: '1px solid var(--border)' }),
});
const inputS = {
  width: '100%', background: '#FAFAF8', border: '1px solid #D0D2C0',
  borderRadius: '12px', color: '#252821', fontSize: '14px',
  padding: '11px 16px', outline: 'none', boxSizing: 'border-box',
  fontFamily: '"Inter", sans-serif',
};

const CATEGORIES = ['Weddings', 'Birthdays', 'Anniversaries', 'Corporate Events', 'Concerts & Shows', 'Other'];
const BLANK = { title: '', category: '', description: '', image: '', images: [], location: '', eventDate: '', clientName: '', tags: [], displayOrder: 0, isPublished: true, isFeatured: false };

function PortfolioModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({ ...BLANK, ...(item || {}) });
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const addTag = () => { if (tagInput.trim()) { set('tags', [...(form.tags || []), tagInput.trim()]); setTagInput(''); } };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true); await onSave(form); setSaving(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 24px' }}>
          {item ? 'Edit Portfolio Item' : 'New Portfolio Item'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Title *</label>
            <input style={inputS} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Rayan & Sara's Wedding" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Category</label>
            <select style={{ ...inputS }} value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">Select category…</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Description</label>
          <textarea style={{ ...inputS, height: '90px', resize: 'vertical', lineHeight: 1.6 }} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Describe the event…" />
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Cover Image URL</label>
          <input style={inputS} value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="https://… or /images/portfolio/…" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Location</label>
            <input style={inputS} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Karachi, Pakistan" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Event Date</label>
            <input type="date" style={inputS} value={form.eventDate ? form.eventDate.substring(0,10) : ''} onChange={(e) => set('eventDate', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Client Name</label>
            <input style={inputS} value={form.clientName} onChange={(e) => set('clientName', e.target.value)} placeholder="Optional — public name" />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Display Order</label>
            <input type="number" style={{ ...inputS, width: '100%' }} value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} />
          </div>
        </div>

        {/* Tags */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Tags</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input style={{ ...inputS, flex: 1 }} value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Press Enter to add" />
            <button onClick={addTag} style={{ ...btn('outline'), padding: '11px 16px' }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(form.tags || []).map((t, i) => (
              <span key={i} style={{ background: 'rgba(197,166,107,.12)', color: 'var(--gold)', fontSize: '12px', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {t} <button onClick={() => set('tags', form.tags.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0, lineHeight: 1 }}><X size={11} /></button>
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', marginBottom: '28px' }}>
          {[{ id: 'pt-pub', key: 'isPublished', label: 'Published (visible on website)' }, { id: 'pt-feat', key: 'isFeatured', label: 'Featured' }].map(({ id, key, label }) => (
            <label key={id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" id={id} checked={form[key]} onChange={(e) => set(key, e.target.checked)} style={{ width: '15px', height: '15px', accentColor: 'var(--olive)' }} />
              <span style={{ fontSize: '13px', color: 'var(--text)' }}>{label}</span>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btn('outline')}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btn('primary'), opacity: saving ? .7 : 1 }}>
            {saving ? 'Saving…' : (item ? 'Update Item' : 'Add to Portfolio')}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ item, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '400px', padding: '32px', textAlign: 'center' }}>
        <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', margin: '0 0 8px', color: 'var(--heading)' }}>Delete Portfolio Item?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 24px' }}><strong style={{ color: 'var(--heading)' }}>{item?.title}</strong> will be permanently removed.</p>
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

export default function AdminPortfolio() {
  const { getAuthHeaders } = useAdminAuth();
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [modal, setModal]       = useState(null);
  const [deleteTarget, setDT]   = useState(null);
  const [filterCat, setFilter]  = useState('All');

  const fetchItems = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/portfolio/admin/all', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) setItems(json.data || []);
      else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSave = async (form) => {
    const isEdit = !!form._id;
    try {
      const res  = await fetch(isEdit ? `/api/portfolio/${form._id}` : '/api/portfolio', { method: isEdit ? 'PUT' : 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success(isEdit ? 'Portfolio item updated!' : 'Portfolio item added!');
      setModal(null); fetchItems();
    } catch (e) { toast.error(e.message || 'Could not save'); }
  };

  const handleDelete = async () => {
    try {
      const res  = await fetch(`/api/portfolio/${deleteTarget._id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Item deleted');
      setDT(null);
      setItems((p) => p.filter((x) => x._id !== deleteTarget._id));
    } catch (e) { toast.error(e.message || 'Could not delete'); }
  };

  const togglePublish = async (item) => {
    try {
      const res  = await fetch(`/api/portfolio/${item._id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, isPublished: !item.isPublished }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setItems((p) => p.map((x) => x._id === item._id ? { ...x, isPublished: !x.isPublished } : x));
      toast.success(`Item ${!item.isPublished ? 'published' : 'unpublished'}`);
    } catch (e) { toast.error(e.message || 'Error'); }
  };

  const cats = ['All', ...CATEGORIES];
  const filtered = filterCat === 'All' ? items : items.filter((x) => x.category === filterCat);

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Portfolio</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>Showcase your finest events — {items.length} items</p>
        </div>
        <button onClick={() => setModal({ mode: 'create' })} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff' }}>
          <Plus size={15} /> Add Item
        </button>
      </div>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {cats.map((c) => (
          <button key={c} onClick={() => setFilter(c)} style={{ padding: '7px 16px', borderRadius: '20px', border: '1px solid var(--border)', background: filterCat === c ? 'var(--grad-active)' : 'var(--pearl)', color: filterCat === c ? '#fff' : 'var(--text)', fontFamily: '"Inter", sans-serif', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading portfolio…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchItems} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: '13px' }}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...card, padding: '56px', textAlign: 'center' }}>
          <Image size={40} color="var(--gold)" style={{ marginBottom: '14px', opacity: .6 }} />
          <p style={{ fontSize: '15px', color: 'var(--heading)', margin: '0 0 16px' }}>No portfolio items yet.</p>
          <button onClick={() => setModal({ mode: 'create' })} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: '13px' }}>
            <Plus size={14} /> Add First Item
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {filtered.map((item) => (
            <div key={item._id} style={{ ...card, overflow: 'hidden' }}>
              <div style={{ height: '160px', background: '#E9EDE5', backgroundImage: item.image ? `url(${item.image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                {!item.image && <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}><Image size={28} color="var(--muted)" /></div>}
                <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '5px' }}>
                  {item.isFeatured && <span style={{ background: 'rgba(197,166,107,.9)', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '3px 7px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '3px' }}><Star size={9} /> Featured</span>}
                  <span style={{ background: item.isPublished ? 'rgba(80,88,44,.85)' : 'rgba(100,100,100,.75)', color: '#fff', fontSize: '10px', fontWeight: 700, padding: '3px 7px', borderRadius: '20px' }}>{item.isPublished ? 'Published' : 'Draft'}</span>
                </div>
              </div>
              <div style={{ padding: '14px' }}>
                <div style={{ fontSize: '11px', color: 'var(--gold)', fontWeight: 600, letterSpacing: '.3px', marginBottom: '3px' }}>{item.category || 'Uncategorized'}</div>
                <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '14px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>{item.title}</h3>
                {item.location && <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '0 0 12px' }}>📍 {item.location}</p>}
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => setModal({ mode: 'edit', item })} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', border: 'none', background: 'linear-gradient(180deg,#89945D 0%,#53602F 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                    <Edit2 size={11} /> Edit
                  </button>
                  <button onClick={() => togglePublish(item)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer' }}>
                    {item.isPublished ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                  <button onClick={() => setDT(item)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <PortfolioModal item={modal.mode === 'edit' ? modal.item : null} onClose={() => setModal(null)} onSave={handleSave} />}
      {deleteTarget && <ConfirmModal item={deleteTarget} onClose={() => setDT(null)} onConfirm={handleDelete} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
