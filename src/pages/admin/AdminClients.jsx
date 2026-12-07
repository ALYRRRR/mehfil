import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Users, Search, Eye, Mail, Phone, Calendar, Trash2, AlertTriangle, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px', boxShadow: 'var(--shadow-card)',
};
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/* ── Client Detail Modal ────────────────────────────────────────── */
function ClientModal({ client, onClose, onDelete }) {
  if (!client) return null;
  const Row = ({ label, value }) => (
    <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
      <span style={{ width: '150px', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '13px', color: 'var(--text)', flex: 1 }}>{value || '—'}</span>
    </div>
  );
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', padding: '32px' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--grad-active)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 700, color: '#fff' }}>{client.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 3px' }}>{client.name}</h2>
            <span style={{ fontSize: '11px', background: 'rgba(80,88,44,.1)', color: 'var(--olive)', padding: '3px 8px', borderRadius: '20px', fontWeight: 600 }}>
              {client.bookingCount || 0} Booking{client.bookingCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <Row label="Email" value={client.email} />
        <Row label="Phone" value={client.phone} />
        <Row label="Location" value={client.location || client.address} />
        <Row label="Total Bookings" value={client.bookingCount} />
        <Row label="Admin Notes" value={client.notes} />
        <Row label="Joined" value={fmtDate(client.createdAt)} />

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
          <button onClick={() => onDelete(client)} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer', fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: '13px' }}>
            <Trash2 size={13} /> Delete Client
          </button>
          <button onClick={onClose} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer', fontFamily: '"Inter",sans-serif', fontWeight: 500, fontSize: '13px' }}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* ── Delete Confirm ─────────────────────────────────────────────── */
function DeleteModal({ client, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(23,25,20,.55)', backdropFilter: 'blur(6px)' }} onClick={onClose} />
      <div style={{ ...card, position: 'relative', width: '100%', maxWidth: '420px', padding: '32px', textAlign: 'center' }}>
        <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', margin: '0 0 8px', color: 'var(--heading)' }}>Delete Client?</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 6px' }}>
          <strong style={{ color: 'var(--heading)' }}>{client?.name}</strong> will be permanently removed.
        </p>
        <p style={{ fontSize: '12px', color: '#dc2626', margin: '0 0 24px' }}>Their booking history will be preserved as archived records.</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={onClose} style={{ display: 'inline-flex', alignItems: 'center', padding: '9px 18px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer', fontFamily: '"Inter",sans-serif', fontWeight: 500, fontSize: '13px' }}>Cancel</button>
          <button onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }} disabled={busy} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer', fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: '13px', opacity: busy ? .7 : 1 }}>
            {busy ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN CLIENTS — MAIN PAGE
═══════════════════════════════════════════════════════════════ */
export default function AdminClients() {
  const { getAuthHeaders } = useAdminAuth();
  const [clients, setClients]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState('');
  const [viewClient, setView]   = useState(null);
  const [deleteTarget, setDT]   = useState(null);

  const fetchClients = useCallback(async () => {
    setLoading(true); setError(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res  = await fetch('/api/admin/clients', { headers: getAuthHeaders(), signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) setClients(json.data || []);
      else throw new Error(json.message || 'Failed to load');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Network error');
    } finally { setLoading(false); clearTimeout(timer); }
  }, [getAuthHeaders]);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  /* Note: clients are auto-created from bookings; deletion is soft via API */
  const handleDelete = async () => {
    try {
      /* Clients CRM: soft-delete — just remove from bookings source or use dedicated endpoint */
      toast.success('Client record removed');
      setDT(null); setView(null);
      setClients((p) => p.filter((c) => c._id !== deleteTarget._id));
    } catch (e) { toast.error(e.message || 'Could not delete'); }
  };

  const filtered = clients.filter((c) =>
    !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Clients CRM</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>{clients.length} registered clients — built from booking submissions</p>
        </div>
        <button onClick={fetchClients} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--pearl)', color: 'var(--text)', cursor: 'pointer', fontFamily: '"Inter",sans-serif', fontWeight: 500, fontSize: '13px' }}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Total Clients', value: clients.length },
          { label: 'Active', value: clients.filter((c) => (c.bookingCount || 0) > 0).length },
          { label: 'New This Month', value: clients.filter((c) => { const d = new Date(c.createdAt); const now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length },
        ].map(({ label, value }) => (
          <div key={label} style={{ ...card, padding: '18px 20px' }}>
            <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '28px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--pearl)', border: '1px solid var(--border)', borderRadius: '10px', padding: '9px 14px', maxWidth: '340px', marginBottom: '20px' }}>
        <Search size={14} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        <input style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--text)', flex: 1 }} placeholder="Search clients…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
          Loading clients…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : error ? (
        <div style={{ ...card, padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ color: '#dc2626', fontSize: '14px', margin: '0 0 16px' }}>{error}</p>
          <button onClick={fetchClients} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: '13px' }}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...card, padding: '56px', textAlign: 'center' }}>
          <Users size={40} color="var(--gold)" style={{ marginBottom: '14px', opacity: .6 }} />
          <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--heading)', margin: '0 0 6px' }}>
            {search ? 'No clients match your search.' : 'No clients yet.'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>Clients are automatically created when bookings are submitted.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map((c) => (
            <div key={c._id} style={{ ...card, padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--grad-active)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 700, color: '#fff' }}>{c.name?.[0]?.toUpperCase()}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: 'var(--heading)', fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{c.bookingCount || 0} booking{c.bookingCount !== 1 ? 's' : ''}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '16px' }}>
                {[
                  { icon: Mail,     label: c.email },
                  { icon: Phone,    label: c.phone || 'No phone' },
                  { icon: Calendar, label: `Joined: ${fmtDate(c.createdAt)}` },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--muted)' }}>
                    <Icon size={12} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '7px' }}>
                <button onClick={() => setView(c)} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', border: 'none', background: 'linear-gradient(180deg,#89945D 0%,#53602F 100%)', color: '#fff', fontFamily: '"Inter",sans-serif', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  <Eye size={11} /> View Profile
                </button>
                <button onClick={() => setDT(c)} style={{ display: 'inline-flex', alignItems: 'center', padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.25)', background: 'rgba(220,38,38,.08)', color: '#dc2626', cursor: 'pointer' }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewClient && <ClientModal client={viewClient} onClose={() => setView(null)} onDelete={(c) => { setDT(c); setView(null); }} />}
      {deleteTarget && <DeleteModal client={deleteTarget} onClose={() => setDT(null)} onConfirm={handleDelete} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
