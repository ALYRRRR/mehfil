import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Bell, CheckCheck, Trash2, Calendar, MessageSquare, CalendarCheck, AlertCircle, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};

const TYPE_CONFIG = {
  inquiry:   { icon: MessageSquare,  color: 'var(--olive-muted)', bg: 'rgba(120,129,81,.1)' },
  booking:   { icon: CalendarCheck,  color: 'var(--gold)',        bg: 'rgba(197,166,107,.1)' },
  event:     { icon: Calendar,       color: 'var(--olive)',       bg: 'rgba(80,88,44,.1)' },
  system:    { icon: Info,           color: '#6366f1',            bg: 'rgba(99,102,241,.1)' },
  alert:     { icon: AlertCircle,    color: '#e55a5a',            bg: 'rgba(229,90,90,.1)' },
};

const FILTERS = ['All', 'Unread', 'Inquiry', 'Booking', 'Event', 'System', 'Alert'];

const fmtTime = (d) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

/* ── DEMO data at top to avoid hoisting issues ── */
const DEMO_NOTIFICATIONS = [
  { _id: '1', type: 'inquiry',  title: 'New Inquiry — Wedding',       message: 'Ayesha Malik submitted a wedding inquiry for December 2026. Requested Sovereign package.', read: false, createdAt: new Date(Date.now() - 8 * 60000) },
  { _id: '2', type: 'inquiry',  title: 'New Inquiry — Birthday',      message: 'Hamza Tariq is inquiring about a luxury birthday celebration for January 2027.', read: false, createdAt: new Date(Date.now() - 22 * 60000) },
  { _id: '3', type: 'booking',  title: 'Booking Confirmed — MB-1001', message: "Rayan Ahmed's corporate event booking is confirmed. Event date: 30 Nov 2026. Amount: ₨ 180,000.", read: false, createdAt: new Date(Date.now() - 2 * 3600000) },
  { _id: '4', type: 'booking',  title: 'New Booking — MB-1002',       message: 'Sara Khan submitted a booking for a corporate seminar on 5 Dec 2026.', read: false, createdAt: new Date(Date.now() - 4 * 3600000) },
  { _id: '5', type: 'event',    title: 'Upcoming Event — 3 Days',     message: "Fatima Zahra's wedding event is in 3 days. Final décor checklist is pending.", read: true, createdAt: new Date(Date.now() - 24 * 3600000) },
  { _id: '6', type: 'alert',    title: 'Payment Overdue — MB-1003',   message: 'MB-1003 advance payment is 5 days overdue. Please follow up with the client.', read: false, createdAt: new Date(Date.now() - 35 * 60000) },
  { _id: '7', type: 'system',   title: 'Platform Updated to v2.1',    message: 'MEHFIL Admin Dashboard updated. New Deals module, improved Notifications and Settings are now live.', read: true, createdAt: new Date(Date.now() - 3 * 24 * 3600000) },
  { _id: '8', type: 'inquiry',  title: 'New Inquiry — Anniversary',   message: 'Usman Ali is planning a 25th anniversary celebration. Interested in the Signature Mehfil package.', read: true, createdAt: new Date(Date.now() - 6 * 3600000) },
];

export default function AdminNotifications() {
  const { getAuthHeaders } = useAdminAuth();
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState('All');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      const res  = await fetch('/api/admin/notifications', { headers });
      if (res.status === 401) { setNotifications(DEMO_NOTIFICATIONS); setLoading(false); return; }
      const json = await res.json();
      if (json.success) setNotifications(json.data || []);
      else setNotifications(DEMO_NOTIFICATIONS);
    } catch {
      setNotifications(DEMO_NOTIFICATIONS);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async (id) => {
    try { await fetch(`/api/admin/notifications/${id}/read`, { method: 'PATCH', headers: getAuthHeaders() }); } catch {}
    setNotifications((n) => n.map((x) => x._id === id ? { ...x, read: true } : x));
  };

  const markAllRead = async () => {
    try { await fetch('/api/admin/notifications/read-all', { method: 'PATCH', headers: getAuthHeaders() }); } catch {}
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
    toast.success('All notifications marked as read');
  };

  const deleteNotif = async (id) => {
    try { await fetch(`/api/admin/notifications/${id}`, { method: 'DELETE', headers: getAuthHeaders() }); } catch {}
    setNotifications((n) => n.filter((x) => x._id !== id));
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'All')    return true;
    if (filter === 'Unread') return !n.read;
    return n.type?.toLowerCase() === filter.toLowerCase();
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>
            Notifications
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary" onClick={markAllRead} style={{ minHeight: '40px', gap: '8px' }}>
            <CheckCheck size={15} /> Mark All Read
          </button>
        )}
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '7px 16px', borderRadius: '999px', fontSize: '12px', fontWeight: 500,
              cursor: 'pointer', border: '1px solid var(--border)',
              background: filter === f ? 'var(--grad-active)' : 'var(--grad-secondary)',
              color: filter === f ? '#fff' : 'var(--text)',
              boxShadow: filter === f ? '0 4px 10px rgba(52,59,22,.2)' : 'none',
              transition: 'all .2s',
            }}
          >
            {f}
            {f === 'Unread' && unreadCount > 0 && (
              <span style={{ marginLeft: '6px', background: '#e55a5a', color: '#fff', borderRadius: '20px', padding: '1px 6px', fontSize: '10px', fontWeight: 700 }}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '56px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
            Loading notifications…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
            <Bell size={40} style={{ marginBottom: '16px', opacity: .3 }} />
            <p style={{ margin: 0, fontSize: '15px' }}>No notifications</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px' }}>You're all caught up!</p>
          </div>
        ) : (
          <div>
            {filtered.map((n, idx) => {
              const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
              const Icon = cfg.icon;
              return (
                <div
                  key={n._id}
                  onClick={() => !n.read && markRead(n._id)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '14px',
                    padding: '16px 20px',
                    borderBottom: idx < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                    background: n.read ? 'transparent' : 'rgba(197,166,107,.05)',
                    cursor: n.read ? 'default' : 'pointer',
                    transition: 'background .15s',
                  }}
                  onMouseEnter={(e) => { if (!n.read) e.currentTarget.style.background = 'rgba(197,166,107,.1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(197,166,107,.05)'; }}
                >
                  {/* Icon */}
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: cfg.bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={18} style={{ color: cfg.color }} />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                      <span style={{ fontWeight: n.read ? 400 : 600, color: 'var(--heading)', fontSize: '14px' }}>
                        {n.title}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--muted)', flexShrink: 0 }}>
                        {fmtTime(n.createdAt)}
                      </span>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--muted)', lineHeight: 1.5 }}>
                      {n.message}
                    </p>
                  </div>

                  {/* Unread dot + delete */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    {!n.read && (
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteNotif(n._id); }}
                      style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid rgba(220,38,38,.2)', background: 'rgba(220,38,38,.06)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#e55a5a', flexShrink: 0 }}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
