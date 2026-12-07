import React, { useState, useEffect, useCallback } from 'react';
import { Star, Trash2, RefreshCw, Eye, AlertCircle, MessageSquare, CheckCircle, Clock } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

const BTN = {
  primary: {
    background: 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)',
    color: '#FAFAF7', border: 'none', borderRadius: '8px',
    padding: '8px 18px', fontSize: '13px', fontWeight: 600,
    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px',
  },
  ghost: {
    background: 'transparent', color: '#52633F', border: '1px solid #C8D4B8',
    borderRadius: '8px', padding: '7px 16px', fontSize: '13px',
    fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px',
  },
  danger: {
    background: 'transparent', color: '#c0392b', border: '1px solid #f5c6c6',
    borderRadius: '8px', padding: '7px 14px', fontSize: '12px',
    fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px',
  },
};

const STAR_COLOR = '#C5A66B';
const TYPE_LABELS = { complaint: 'Complaint', suggestion: 'Suggestion', all: 'All' };

function StarRating({ rating = 0 }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s} size={13}
          fill={s <= rating ? STAR_COLOR : 'none'}
          stroke={s <= rating ? STAR_COLOR : '#C8D4B8'}
        />
      ))}
    </span>
  );
}

function ConfirmModal({ item, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(37,40,33,0.55)',
      zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
    }}>
      <div style={{
        background: '#FAFAF7', borderRadius: '16px', padding: '32px 28px',
        maxWidth: '420px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,.18)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '50%', background: '#FEE2E2',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
          }}>
            <Trash2 size={22} color="#c0392b" />
          </div>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#252821' }}>Delete Review</h3>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#74786D', lineHeight: 1.5 }}>
            Delete the submission from <strong>{item?.name}</strong>? This cannot be undone.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button style={BTN.ghost} onClick={onCancel}>Cancel</button>
          <button
            style={{ ...BTN.primary, background: 'linear-gradient(180deg,#e74c3c,#c0392b)' }}
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function ViewModal({ item, onClose }) {
  if (!item) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(37,40,33,0.55)',
      zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
    }}>
      <div style={{
        background: '#FAFAF7', borderRadius: '16px', padding: '32px 28px',
        maxWidth: '500px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,.18)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#252821' }}>{item.name}</h3>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#74786D' }}>{item.email}</p>
          </div>
          <span style={{
            background: item.type === 'complaint' ? '#FEE2E2' : '#D1FAE5',
            color: item.type === 'complaint' ? '#c0392b' : '#065F46',
            borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase',
          }}>
            {item.type}
          </span>
        </div>
        <div style={{
          background: '#F5F3EC', borderRadius: '10px', padding: '16px 18px',
          fontSize: '14px', color: '#252821', lineHeight: 1.65, marginBottom: '16px',
        }}>
          {item.message}
        </div>
        <p style={{ margin: '0 0 20px', fontSize: '12px', color: '#74786D' }}>
          Submitted: {new Date(item.createdAt || item.date).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
          })}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button style={BTN.primary} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminReviews() {
  const { getAuthHeaders } = useAdminAuth();
  const [reviews, setReviews]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [filter, setFilter]         = useState('all');
  const [viewItem, setViewItem]     = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const res = await fetch('/api/feedback/list', {
        headers: getAuthHeaders(),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const json = await res.json();
      const list = json.data || json.feedbacks || [];
      setReviews(Array.isArray(list) ? list : []);
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/feedback/${deleteItem._id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      setReviews((prev) => prev.filter((r) => r._id !== deleteItem._id));
      setDeleteItem(null);
    } catch (e) {
      alert(e.message || 'Could not delete.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = filter === 'all' ? reviews : reviews.filter((r) => r.type === filter);

  const stats = {
    total: reviews.length,
    complaints: reviews.filter((r) => r.type === 'complaint').length,
    suggestions: reviews.filter((r) => r.type === 'suggestion').length,
  };

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', color: '#252821' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, letterSpacing: '-0.02em' }}>Reviews &amp; Feedback</h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#74786D' }}>Client testimonials and contact submissions</p>
        </div>
        <button style={BTN.ghost} onClick={load} disabled={loading}>
          <RefreshCw size={14} style={{ animation: loading ? 'spin .8s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Total Submissions', value: stats.total, icon: <MessageSquare size={18} />, color: '#52633F' },
          { label: 'Suggestions',       value: stats.suggestions, icon: <CheckCircle size={18} />, color: '#16A34A' },
          { label: 'Complaints',        value: stats.complaints,  icon: <AlertCircle size={18} />, color: '#c0392b' },
        ].map((s) => (
          <div key={s.label} style={{
            background: '#FAFAF7', border: '1px solid #E9EDE5', borderRadius: '12px',
            padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px', background: `${s.color}18`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color,
            }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#252821' }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: '#74786D', marginTop: '1px' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['all', 'suggestion', 'complaint'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '7px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 500,
              cursor: 'pointer', border: '1px solid',
              background: filter === f ? 'linear-gradient(180deg,#89945D 0%,#53602F 48%,#303B18 100%)' : 'transparent',
              color: filter === f ? '#FAFAF7' : '#52633F',
              borderColor: filter === f ? 'transparent' : '#C8D4B8',
            }}
          >
            {TYPE_LABELS[f] || f}
            {f !== 'all' && (
              <span style={{ marginLeft: '6px', fontWeight: 700 }}>
                ({f === 'suggestion' ? stats.suggestions : stats.complaints})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: '#74786D' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%', margin: '0 auto 16px',
            border: '2px solid #E9EDE5', borderTop: '2px solid #C5A66B',
            animation: 'spin .8s linear infinite',
          }} />
          <p style={{ margin: 0, fontSize: '14px' }}>Loading reviews...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div style={{
          background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px',
          padding: '24px', textAlign: 'center',
        }}>
          <AlertCircle size={28} color="#c0392b" style={{ marginBottom: '10px' }} />
          <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#c0392b' }}>{error}</p>
          <button style={BTN.primary} onClick={load}>Try Again</button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div style={{
          background: '#FAFAF7', border: '1px solid #E9EDE5', borderRadius: '12px',
          padding: '64px', textAlign: 'center', color: '#74786D',
        }}>
          <Star size={36} style={{ marginBottom: '16px', opacity: 0.35 }} />
          <p style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: '#252821' }}>No Reviews Yet</p>
          <p style={{ margin: '6px 0 0', fontSize: '13px' }}>
            {filter === 'all' ? 'Client feedback will appear here once submitted.' : `No ${filter}s found.`}
          </p>
        </div>
      )}

      {/* Reviews Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: '16px' }}>
          {filtered.map((r) => (
            <div
              key={r._id}
              style={{
                background: '#FAFAF7', border: '1px solid #E9EDE5', borderRadius: '14px',
                padding: '20px 22px', boxShadow: '0 2px 8px rgba(72,59,35,.05)',
              }}
            >
              {/* Type badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{
                  background: r.type === 'complaint' ? '#FEE2E2' : '#D1FAE5',
                  color: r.type === 'complaint' ? '#c0392b' : '#065F46',
                  borderRadius: '20px', padding: '3px 10px', fontSize: '11px',
                  fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {r.type}
                </span>
                <span style={{ fontSize: '11px', color: '#74786D', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={11} />
                  {new Date(r.createdAt || r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>

              {/* Name & Email */}
              <div style={{ marginBottom: '10px' }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', color: '#252821' }}>{r.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#74786D' }}>{r.email}</p>
              </div>

              {/* Message preview */}
              <p style={{
                margin: '0 0 16px', fontSize: '13px', color: '#52633F', lineHeight: 1.6,
                display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}>
                {r.message}
              </p>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #E9EDE5', paddingTop: '14px' }}>
                <button style={BTN.ghost} onClick={() => setViewItem(r)}>
                  <Eye size={13} /> View
                </button>
                <button style={BTN.danger} onClick={() => setDeleteItem(r)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {viewItem  && <ViewModal item={viewItem} onClose={() => setViewItem(null)} />}
      {deleteItem && (
        <ConfirmModal
          item={deleteItem}
          onCancel={() => setDeleteItem(null)}
          onConfirm={handleDelete}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
