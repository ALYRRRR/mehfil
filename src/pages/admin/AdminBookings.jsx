import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  CalendarCheck, Plus, Eye, Edit2, Trash2, Search,
  RefreshCw, X, AlertTriangle, Check, XCircle,
  Clock, CheckCircle, ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ── Styles ─────────────────────────────────────────────────────── */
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
const btnPrimary = {
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px',
  background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff',
};
const btnOutline = {
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: '9px 18px', borderRadius: '12px', border: '1px solid var(--border)',
  background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '13px',
};
const btnDanger = {
  display: 'inline-flex', alignItems: 'center', gap: '7px',
  padding: '9px 18px', borderRadius: '12px', border: '1px solid rgba(220,38,38,.25)',
  background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer',
  fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: '13px',
};

/* ── Status config ──────────────────────────────────────────────── */
const STATUS_CONFIG = {
  pending:        { bg: 'rgba(197,166,107,.12)', color: '#8B6914', dot: '#C5A66B',  label: 'Pending' },
  'Pending':      { bg: 'rgba(197,166,107,.12)', color: '#8B6914', dot: '#C5A66B',  label: 'Pending' },
  confirmed:      { bg: 'rgba(74,120,54,.12)',   color: '#3A7832', dot: '#5A9E4A',  label: 'Confirmed' },
  'Confirmed':    { bg: 'rgba(74,120,54,.12)',   color: '#3A7832', dot: '#5A9E4A',  label: 'Confirmed' },
  'in-planning':  { bg: 'rgba(99,102,241,.1)',   color: '#4F46E5', dot: '#6366F1',  label: 'In Planning' },
  'In Planning':  { bg: 'rgba(99,102,241,.1)',   color: '#4F46E5', dot: '#6366F1',  label: 'In Planning' },
  'in-progress':  { bg: 'rgba(234,179,8,.12)',   color: '#92400E', dot: '#F59E0B',  label: 'In Progress' },
  'In Progress':  { bg: 'rgba(234,179,8,.12)',   color: '#92400E', dot: '#F59E0B',  label: 'In Progress' },
  completed:      { bg: 'rgba(80,88,44,.12)',    color: '#41491F', dot: '#626D40',  label: 'Completed' },
  'Completed':    { bg: 'rgba(80,88,44,.12)',    color: '#41491F', dot: '#626D40',  label: 'Completed' },
  cancelled:      { bg: 'rgba(220,38,38,.1)',    color: '#c0392b', dot: '#EF4444',  label: 'Cancelled' },
  'Cancelled':    { bg: 'rgba(220,38,38,.1)',    color: '#c0392b', dot: '#EF4444',  label: 'Cancelled' },
  rejected:       { bg: 'rgba(107,114,128,.1)',  color: '#6B7280', dot: '#9CA3AF',  label: 'Rejected' },
  'Rejected':     { bg: 'rgba(107,114,128,.1)',  color: '#6B7280', dot: '#9CA3AF',  label: 'Rejected' },
};

const EVENT_TYPES = ['Weddings', 'Birthdays', 'Anniversaries', 'Corporate Events', 'Concerts & Shows', 'Other'];
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/* ── Status Badge ───────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const key = (status || '').toLowerCase().replace(/\s+/g, '-');
  const sc = STATUS_CONFIG[key] || STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: sc.bg, color: sc.color, fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '20px', letterSpacing: '.2px' }}>
      <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: sc.dot, flexShrink: 0 }} />
      {sc.label}
    </span>
  );
}

/* ── Booking Form Modal ─────────────────────────────────────────── */
function BookingModal({ booking, onClose, onSave }) {
  const isEdit = !!booking?._id;
  const [form, setForm] = useState({
    clientName: '', clientEmail: '', clientPhone: '', eventType: 'Weddings',
    eventDate: '', eventLocation: '', guestCount: '', estimatedBudget: '',
    packageName: '', additionalRequirements: '', status: 'pending',
    ...(booking || {}),
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.clientName.trim() || !form.clientEmail.trim()) return toast.error('Name and email are required');
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const LabelInput = ({ label, field, type = 'text', placeholder = '', required = false }) => (
    <div>
      <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>{label}{required && ' *'}</label>
      <input type={type} style={inputS} value={form[field] || ''} onChange={(e) => set(field, e.target.value)} placeholder={placeholder} />
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 24px' }}>
          {isEdit ? `Edit Booking — ${booking.bookingId || ''}` : 'New Booking'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LabelInput label="Client Name" field="clientName" placeholder="Full name" required />
          <LabelInput label="Email" field="clientEmail" type="email" placeholder="client@example.com" required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LabelInput label="Phone" field="clientPhone" placeholder="+966 …" />
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Event Type</label>
            <select style={inputS} value={form.eventType} onChange={(e) => set('eventType', e.target.value)}>
              {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Event Date</label>
            <input type="date" style={inputS} value={form.eventDate ? form.eventDate.substring(0,10) : ''} onChange={(e) => set('eventDate', e.target.value)} />
          </div>
          <LabelInput label="Location" field="eventLocation" placeholder="e.g. Karachi" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LabelInput label="Guest Count" field="guestCount" placeholder="e.g. 200" />
          <LabelInput label="Estimated Budget" field="estimatedBudget" placeholder="e.g. ₨ 500,000" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <LabelInput label="Selected Package" field="packageName" placeholder="e.g. The Sovereign Mehfil" />
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Status</label>
            <select style={inputS} value={form.status} onChange={(e) => set('status', e.target.value)}>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: '28px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Additional Requirements</label>
          <textarea style={{ ...inputS, height: '90px', resize: 'vertical', lineHeight: 1.6 }} value={form.additionalRequirements || ''} onChange={(e) => set('additionalRequirements', e.target.value)} placeholder="Any special requests or notes…" />
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnOutline}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ ...btnPrimary, opacity: saving ? .7 : 1 }}>
            {saving ? 'Saving…' : (isEdit ? 'Update Booking' : 'Create Booking')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Booking Details Modal ──────────────────────────────────────── */
function DetailsModal({ booking, onClose, onEdit, onDelete, onStatusChange }) {
  if (!booking) return null;
  const Row = ({ label, value }) => (
    <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
      <span style={{ width: '160px', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '13px', color: 'var(--text)', flex: 1 }}>{value || '—'}</span>
    </div>
  );
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>
              {booking.bookingId || 'Booking'}
            </h2>
            <StatusBadge status={booking.status} />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--muted)', margin: 0 }}>Created {fmtDate(booking.createdAt)}</p>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <Row label="Client Name" value={booking.clientName} />
          <Row label="Email" value={booking.clientEmail} />
          <Row label="Phone" value={booking.clientPhone} />
          <Row label="Event Type" value={booking.eventType} />
          <Row label="Event Date" value={fmtDate(booking.eventDate)} />
          <Row label="Location" value={booking.eventLocation} />
          <Row label="Guest Count" value={booking.guestCount} />
          <Row label="Budget" value={booking.estimatedBudget} />
          <Row label="Package" value={booking.packageName} />
          <Row label="Requirements" value={booking.additionalRequirements} />
        </div>

        {/* Quick Status Change */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '8px' }}>Update Status</label>
          <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <button key={k} onClick={() => onStatusChange(booking._id, k)} style={{ padding: '5px 12px', borderRadius: '20px', border: `1px solid ${booking.status === k ? 'transparent' : 'var(--border)'}`, background: booking.status === k ? v.dot : 'var(--pearl)', color: booking.status === k ? '#fff' : 'var(--text)', fontFamily: '"Inter",sans-serif', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button onClick={() => onDelete(booking)} style={btnDanger}><Trash2 size={13} /> Delete</button>
          <button onClick={onClose} style={btnOutline}>Close</button>
          <button onClick={() => onEdit(booking)} style={btnPrimary}><Edit2 size={13} /> Edit</button>
        </div>
      </div>
    </div>
  );
}

/* ── Delete Confirm ─────────────────────────────────────────────── */
function DeleteModal({ booking, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '420px', padding: '32px', textAlign: 'center' }}>
        <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', margin: '0 0 8px', color: 'var(--heading)' }}>Delete Booking?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 24px' }}>Booking <strong style={{ color: 'var(--heading)' }}>{booking?.bookingId}</strong> for <strong style={{ color: 'var(--heading)' }}>{booking?.clientName}</strong> will be permanently deleted.</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onClose} style={btnOutline}>Cancel</button>
          <button onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }} disabled={busy} style={{ ...btnDanger, opacity: busy ? .7 : 1 }}>
            {busy ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN BOOKINGS — MAIN PAGE
═══════════════════════════════════════════════════════════════ */
export default function AdminBookings() {
  const { getAuthHeaders } = useAdminAuth();
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatus] = useState('all');
  const [view, setView]           = useState(null);   // { mode: 'detail'|'edit'|'create', booking? }
  const [deleteTarget, setDT]     = useState(null);

  /* ── Fetch ─────────────────────────────────────────────────── */
  const fetchBookings = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch('/api/bookings', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) {
        // Controller returns { bookings, total, ... } inside data
        const list = Array.isArray(json.data) ? json.data : (json.data?.bookings || []);
        setBookings(list);
      } else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  /* ── Save (create / update) ─────────────────────────────────── */
  const handleSave = async (form) => {
    const isEdit = !!form._id;
    try {
      const res  = await fetch(isEdit ? `/api/bookings/${form._id}` : '/api/bookings', { method: isEdit ? 'PUT' : 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success(isEdit ? 'Booking updated!' : 'Booking created!');
      setView(null);
      fetchBookings();
    } catch (e) { toast.error(e.message || 'Could not save booking'); }
  };

  /* ── Status change ──────────────────────────────────────────── */
  const handleStatusChange = async (id, status) => {
    try {
      const res  = await fetch(`/api/bookings/${id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setBookings((p) => p.map((b) => b._id === id ? { ...b, status } : b));
      if (view?.booking?._id === id) setView((v) => ({ ...v, booking: { ...v.booking, status } }));
      toast.success('Status updated!');
    } catch (e) { toast.error(e.message || 'Could not update status'); }
  };

  /* ── Delete ─────────────────────────────────────────────────── */
  const handleDelete = async () => {
    try {
      const res  = await fetch(`/api/bookings/${deleteTarget._id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      toast.success('Booking deleted');
      setDT(null);
      setView(null);
      setBookings((p) => p.filter((b) => b._id !== deleteTarget._id));
    } catch (e) { toast.error(e.message || 'Could not delete'); }
  };

  /* ── Filter ─────────────────────────────────────────────────── */
  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch = !q || b.clientName?.toLowerCase().includes(q) || b.clientEmail?.toLowerCase().includes(q) || b.bookingId?.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  /* ── Stats ──────────────────────────────────────────────────── */
  const stats = [
    { label: 'Total', value: bookings.length, color: 'var(--gold)' },
    { label: 'Pending', value: bookings.filter((b) => b.status === 'pending').length, color: '#C5A66B' },
    { label: 'Confirmed', value: bookings.filter((b) => b.status === 'confirmed').length, color: '#5A9E4A' },
    { label: 'Completed', value: bookings.filter((b) => b.status === 'completed').length, color: 'var(--olive)' },
  ];

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Bookings</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>{bookings.length} total booking records</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchBookings} style={btnOutline}><RefreshCw size={13} /> Refresh</button>
          <button onClick={() => setView({ mode: 'create' })} style={btnPrimary}><Plus size={15} /> New Booking</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {stats.map(({ label, value, color }) => (
          <div key={label} style={{ ...card, padding: '18px 20px' }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '28px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--pearl)', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 14px', flex: '1', minWidth: '220px', maxWidth: '340px' }}>
          <Search size={14} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          <input style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--text)', flex: 1 }} placeholder="Search by name, email or ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {['all', 'pending', 'confirmed', 'in-planning', 'in-progress', 'completed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setStatus(s)} style={{ padding: '7px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: '1px solid var(--border)', background: statusFilter === s ? 'var(--grad-active)' : 'var(--pearl)', color: statusFilter === s ? '#fff' : 'var(--text)', transition: 'all .2s' }}>
            {s === 'all' ? 'All' : (STATUS_CONFIG[s]?.label || s)}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading bookings…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchBookings} style={btnPrimary}><RefreshCw size={14} /> Retry</button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...card, padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <CalendarCheck size={40} style={{ marginBottom: '16px', opacity: .3 }} />
          <p style={{ margin: 0 }}>{search || statusFilter !== 'all' ? 'No bookings match your filters.' : 'No bookings yet.'}</p>
        </div>
      ) : (
        <div style={{ ...card, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'rgba(227,220,208,.35)' }}>
                  {['Booking ID', 'Client', 'Event Type', 'Event Date', 'Package', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '10px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b._id || i} style={{ borderTop: '1px solid var(--border)', transition: 'background .15s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.05)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                    <td style={{ padding: '13px 16px', color: 'var(--olive)', fontWeight: 600, whiteSpace: 'nowrap' }}>{b.bookingId || `#${String(i+1).padStart(4,'0')}`}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ fontWeight: 500, color: 'var(--heading)' }}>{b.clientName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{b.clientEmail}</div>
                    </td>
                    <td style={{ padding: '13px 16px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{b.eventType || '—'}</td>
                    <td style={{ padding: '13px 16px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDate(b.eventDate)}</td>
                    <td style={{ padding: '13px 16px', color: 'var(--muted)' }}>{b.packageName || '—'}</td>
                    <td style={{ padding: '13px 16px' }}><StatusBadge status={b.status} /></td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button title="View" onClick={() => setView({ mode: 'detail', booking: b })} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--olive)' }}><Eye size={12} /></button>
                        <button title="Edit" onClick={() => setView({ mode: 'edit', booking: b })} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--olive)' }}><Edit2 size={12} /></button>
                        <button title="Delete" onClick={() => setDT(b)} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: '#dc2626' }}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {view?.mode === 'detail' && (
        <DetailsModal
          booking={view.booking}
          onClose={() => setView(null)}
          onEdit={(b) => setView({ mode: 'edit', booking: b })}
          onDelete={(b) => { setDT(b); setView(null); }}
          onStatusChange={handleStatusChange}
        />
      )}
      {(view?.mode === 'edit' || view?.mode === 'create') && (
        <BookingModal
          booking={view.mode === 'edit' ? view.booking : null}
          onClose={() => setView(null)}
          onSave={handleSave}
        />
      )}
      {deleteTarget && (
        <DeleteModal booking={deleteTarget} onClose={() => setDT(null)} onConfirm={handleDelete} />
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
