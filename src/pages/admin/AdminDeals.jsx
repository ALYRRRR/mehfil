import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Tag, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Calendar, Percent, X, Check, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/* ── Shared style helpers ─────────────────────────────────────── */
const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};
const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: '10px',
  border: '1px solid var(--border)', background: 'var(--pearl)',
  fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--text)',
  outline: 'none', transition: 'border-color .2s, box-shadow .2s',
};

const EMPTY_DEAL = { title: '', description: '', discountType: 'percent', discountValue: '', validFrom: '', validUntil: '', isActive: true, showOnHomepage: false, badge: '', originalPrice: '', discountedPrice: '', ctaText: 'Book Now' };

export default function AdminDeals() {
  const { getAuthHeaders } = useAdminAuth();
  const [deals, setDeals]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY_DEAL);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(null);

  /* Fetch deals */
  const fetchDeals = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/admin/deals', { headers: getAuthHeaders() });
      const json = await res.json();
      if (json.success) setDeals(json.data || []);
      else setDeals(DEMO_DEALS);
    } catch {
      setDeals(DEMO_DEALS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDeals(); }, []);

  /* Open modal */
  const openCreate = () => { setEditing(null); setForm(EMPTY_DEAL); setModal(true); };
  const openEdit   = (deal) => { setEditing(deal); setForm({ ...deal }); setModal(true); };
  const closeModal = () => { setModal(false); setEditing(null); };

  /* Save deal */
  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true);
    try {
      const url    = editing ? `/api/admin/deals/${editing._id}` : '/api/admin/deals';
      const method = editing ? 'PATCH' : 'POST';
      const res  = await fetch(url, { method, headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (json.success) {
        toast.success(editing ? 'Deal updated' : 'Deal created');
        closeModal();
        fetchDeals();
      } else toast.error(json.message || 'Failed to save deal');
    } catch {
      /* Offline demo */
      if (editing) {
        setDeals((d) => d.map((x) => x._id === editing._id ? { ...x, ...form } : x));
      } else {
        setDeals((d) => [...d, { ...form, _id: Date.now().toString(), createdAt: new Date() }]);
      }
      toast.success(editing ? 'Deal updated (demo)' : 'Deal created (demo)');
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  /* Toggle active */
  const toggleActive = async (deal) => {
    try {
      await fetch(`/api/admin/deals/${deal._id}`, {
        method: 'PATCH',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !deal.isActive }),
      });
    } catch {}
    setDeals((d) => d.map((x) => x._id === deal._id ? { ...x, isActive: !x.isActive } : x));
  };

  /* Delete deal */
  const handleDelete = async (deal) => {
    if (!window.confirm(`Delete "${deal.title}"?`)) return;
    setDeleting(deal._id);
    try {
      await fetch(`/api/admin/deals/${deal._id}`, { method: 'DELETE', headers: getAuthHeaders() });
    } catch {}
    setDeals((d) => d.filter((x) => x._id !== deal._id));
    toast.success('Deal removed');
    setDeleting(null);
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const isExpired = (d) => d && new Date(d) < new Date();

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>
            Deals &amp; Promotions
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
            Manage active offers and time-limited promotions
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="deals-create-btn" style={{ minHeight: '44px' }}>
          <Plus size={15} /> New Deal
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Total Deals', value: deals.length, color: 'var(--gold)' },
          { label: 'Active', value: deals.filter((d) => d.isActive).length, color: '#5A9E4A' },
          { label: 'Expired', value: deals.filter((d) => isExpired(d.validUntil)).length, color: '#e55a5a' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...card, padding: '18px 20px' }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '28px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
            <div style={{ marginTop: '8px', height: '3px', borderRadius: '99px', background: `${color}30` }}>
              <div style={{ height: '100%', width: `${value > 0 ? 100 : 0}%`, borderRadius: '99px', background: color, transition: 'width .5s' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Deals table */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '56px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
            Loading deals…
          </div>
        ) : deals.length === 0 ? (
          <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
            <Tag size={40} style={{ marginBottom: '16px', opacity: .3 }} />
            <p style={{ margin: 0, fontSize: '15px' }}>No deals yet</p>
            <p style={{ margin: '4px 0 16px', fontSize: '12px' }}>Create your first deal or promotion above.</p>
            <button className="btn btn-primary" onClick={openCreate} style={{ minHeight: '40px' }}><Plus size={14} /> Create Deal</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'rgba(227,220,208,.35)' }}>
                  {['Title', 'Discount', 'Valid From', 'Valid Until', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '11px 18px', textAlign: 'left', fontSize: '10px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {deals.map((deal) => {
                  const expired = isExpired(deal.validUntil);
                  return (
                    <tr key={deal._id} style={{ borderTop: '1px solid var(--border)', transition: 'background .15s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.05)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--heading)' }}>{deal.title}</div>
                        {deal.description && <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{deal.description.slice(0, 60)}{deal.description.length > 60 ? '…' : ''}</div>}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(197,166,107,.12)', color: 'var(--olive-dark)', padding: '4px 10px', borderRadius: '20px', fontWeight: 600, fontSize: '12px' }}>
                          {deal.discountValue}{deal.discountType === 'percent' ? '%' : ' PKR'} OFF
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', color: 'var(--muted)' }}>{fmtDate(deal.validFrom)}</td>
                      <td style={{ padding: '14px 18px', color: expired ? '#e55a5a' : 'var(--muted)' }}>{fmtDate(deal.validUntil)}{expired && ' (Expired)'}</td>
                      <td style={{ padding: '14px 18px' }}>
                        <button onClick={() => toggleActive(deal)} title={deal.isActive ? 'Deactivate' : 'Activate'} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: deal.isActive ? '#5A9E4A' : 'var(--muted)' }}>
                          {deal.isActive ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                          {deal.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => openEdit(deal)} title="Edit" style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--olive-medium)', transition: 'border-color .2s' }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--champagne)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button onClick={() => handleDelete(deal)} disabled={deleting === deal._id} title="Delete" style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.2)', background: 'rgba(220,38,38,.06)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: '#e55a5a', transition: 'border-color .2s' }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Create / Edit Modal ─────────────────────────────────── */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(23,25,20,.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ ...card, width: '100%', maxWidth: '500px', padding: '32px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>
                {editing ? 'Edit Deal' : 'New Deal'}
              </h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Title */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Deal Title *</label>
                <input style={inputStyle} placeholder="e.g. Summer Wedding Special" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--champagne)'; e.target.style.boxShadow = '0 0 0 3px rgba(197,166,107,.12)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Description</label>
                <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} placeholder="Short description of the deal…" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--champagne)'; e.target.style.boxShadow = '0 0 0 3px rgba(197,166,107,.12)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                />
              </div>

              {/* Discount type + value */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Discount Type</label>
                  <select style={{ ...inputStyle }} value={form.discountType} onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))}>
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (PKR)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Value</label>
                  <input type="number" style={inputStyle} placeholder={form.discountType === 'percent' ? '10' : '5000'} value={form.discountValue} onChange={(e) => setForm((f) => ({ ...f, discountValue: e.target.value }))}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--champagne)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                  />
                </div>
              </div>

              {/* Dates */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Valid From</label>
                  <input type="date" style={inputStyle} value={form.validFrom ? form.validFrom.slice(0, 10) : ''} onChange={(e) => setForm((f) => ({ ...f, validFrom: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Valid Until</label>
                  <input type="date" style={inputStyle} value={form.validUntil ? form.validUntil.slice(0, 10) : ''} onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))} />
                </div>
              </div>

              {/* Active toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button type="button" onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: form.isActive ? '#5A9E4A' : 'var(--muted)', padding: 0 }}>
                  {form.isActive ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
                <span style={{ fontSize: '13px', color: 'var(--text)' }}>{form.isActive ? 'Active' : 'Inactive'}</span>
              </div>

              {/* Show on Homepage toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button type="button" onClick={() => setForm((f) => ({ ...f, showOnHomepage: !f.showOnHomepage }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: form.showOnHomepage ? 'var(--gold)' : 'var(--muted)', padding: 0 }}>
                  {form.showOnHomepage ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
                <span style={{ fontSize: '13px', color: 'var(--text)' }}>{form.showOnHomepage ? 'Show on Homepage' : 'Hidden from Homepage'}</span>
              </div>

              {/* Badge + CTA */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>Badge Label</label>
                  <input style={inputStyle} placeholder="e.g. Limited Time" value={form.badge || ''} onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', display: 'block', marginBottom: '6px', letterSpacing: '.5px' }}>CTA Button Text</label>
                  <input style={inputStyle} placeholder="Book Now" value={form.ctaText || ''} onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '28px' }}>
              <button className="btn btn-secondary" onClick={closeModal} style={{ flex: 1, minHeight: '44px', justifyContent: 'center' }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1, minHeight: '44px', justifyContent: 'center' }}>
                {saving ? 'Saving…' : editing ? 'Update Deal' : 'Create Deal'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

const DEMO_DEALS = [
  { _id: '1', title: 'Winter Wedding Special', description: 'Exclusive discount for winter bookings', discountType: 'percent', discountValue: '15', validFrom: '2026-11-01', validUntil: '2027-02-28', isActive: true },
  { _id: '2', title: 'Early Bird Corporate', description: 'Book 3 months in advance', discountType: 'flat', discountValue: '50000', validFrom: '2026-10-01', validUntil: '2026-12-31', isActive: true },
  { _id: '3', title: 'Anniversary Package Deal', description: 'Special rates for anniversary events', discountType: 'percent', discountValue: '10', validFrom: '2026-08-01', validUntil: '2026-10-31', isActive: false },
];
