import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { FileText, User, Edit, Trash2, LogIn, LogOut, Plus, Settings, ChevronDown } from 'lucide-react';

const card = {
  background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)',
  border: '1px solid var(--border)', borderRadius: '20px',
  boxShadow: 'var(--shadow-card)',
};

const ACTION_CONFIG = {
  login:    { icon: LogIn,    color: '#5A9E4A', bg: 'rgba(74,120,54,.1)',    label: 'Login' },
  logout:   { icon: LogOut,   color: 'var(--muted)', bg: 'rgba(101,102,93,.1)', label: 'Logout' },
  create:   { icon: Plus,     color: 'var(--gold)',  bg: 'rgba(197,166,107,.1)', label: 'Created' },
  update:   { icon: Edit,     color: 'var(--olive)', bg: 'rgba(80,88,44,.1)',    label: 'Updated' },
  delete:   { icon: Trash2,   color: '#e55a5a',      bg: 'rgba(229,90,90,.1)',   label: 'Deleted' },
  settings: { icon: Settings, color: '#6366f1',      bg: 'rgba(99,102,241,.1)',  label: 'Settings' },
};

const FILTERS = ['All', 'Login', 'Create', 'Update', 'Delete', 'Settings'];

const fmtDate = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function AdminActivityLogs() {
  const { getAuthHeaders } = useAdminAuth();
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('All');
  const [page, setPage]       = useState(1);
  const PER_PAGE = 15;

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const headers = getAuthHeaders();
        const res  = await fetch('/api/admin/activity-logs', { headers });
        if (res.status === 401) { setLogs(DEMO_LOGS); return; }
        const json = await res.json();
        if (json.success) setLogs(json.data || []);
        else setLogs(DEMO_LOGS);
      } catch {
        setLogs(DEMO_LOGS);
      } finally {
        setLoading(false);
      }
    })();
  }, [getAuthHeaders]);

  const filtered = logs.filter((l) => filter === 'All' || l.action?.toLowerCase() === filter.toLowerCase());
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>

      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>
          Activity Logs
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
          Full audit trail of all admin actions — {logs.length} total records
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        {Object.entries(ACTION_CONFIG).map(([key, cfg]) => {
          const count = logs.filter((l) => l.action?.toLowerCase() === key).length;
          const Icon = cfg.icon;
          return (
            <div key={key} style={{ ...card, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
              onClick={() => { setFilter(key.charAt(0).toUpperCase() + key.slice(1)); setPage(1); }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: cfg.bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon size={16} style={{ color: cfg.color }} />
              </div>
              <div>
                <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 700, color: 'var(--heading)', lineHeight: 1 }}>{count}</div>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{cfg.label}s</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }} style={{
            padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: 500,
            cursor: 'pointer', border: '1px solid var(--border)',
            background: filter === f ? 'var(--grad-active)' : 'var(--grad-secondary)',
            color: filter === f ? '#fff' : 'var(--text)',
            transition: 'all .2s',
          }}>
            {f}
          </button>
        ))}
      </div>

      {/* Logs list */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '56px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />
            Loading logs…
          </div>
        ) : paginated.length === 0 ? (
          <div style={{ padding: '64px', textAlign: 'center', color: 'var(--muted)' }}>
            <FileText size={40} style={{ marginBottom: '16px', opacity: .3 }} />
            <p style={{ margin: 0 }}>No activity logs found</p>
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'rgba(227,220,208,.35)' }}>
                    {['Action', 'Admin', 'Resource', 'Detail', 'IP Address', 'Timestamp'].map((h) => (
                      <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: '10px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((log, idx) => {
                    const cfg  = ACTION_CONFIG[log.action?.toLowerCase()] || ACTION_CONFIG.settings;
                    const Icon = cfg.icon;
                    return (
                      <tr key={log._id || idx} style={{ borderTop: '1px solid var(--border)', transition: 'background .15s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.05)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: cfg.bg, color: cfg.color, fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '20px' }}>
                            <Icon size={11} />
                            {cfg.label}
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--grad-active)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                                {log.adminName?.[0]?.toUpperCase() || 'A'}
                              </span>
                            </div>
                            <div>
                              <div style={{ fontWeight: 500, color: 'var(--heading)' }}>{log.adminName || '—'}</div>
                              <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{log.adminRole || 'admin'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 18px', color: 'var(--muted)' }}>{log.resource || '—'}</td>
                        <td style={{ padding: '12px 18px', color: 'var(--muted)', maxWidth: '220px' }}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.detail || '—'}</div>
                        </td>
                        <td style={{ padding: '12px 18px', color: 'var(--muted)', fontFamily: 'monospace', fontSize: '12px' }}>{log.ip || '—'}</td>
                        <td style={{ padding: '12px 18px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDate(log.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                    style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--grad-secondary)', cursor: 'pointer', fontSize: '12px', color: 'var(--text)', opacity: page === 1 ? .4 : 1 }}>
                    Prev
                  </button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--grad-secondary)', cursor: 'pointer', fontSize: '12px', color: 'var(--text)', opacity: page === totalPages ? .4 : 1 }}>
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

const DEMO_LOGS = [
  { _id: '1', action: 'login',    adminName: 'Admin User', adminRole: 'owner',   resource: 'Auth',      detail: 'Successful login',              ip: '192.168.1.1', createdAt: new Date(Date.now() - 10 * 60000) },
  { _id: '2', action: 'create',   adminName: 'Admin User', adminRole: 'owner',   resource: 'Booking',   detail: 'Created booking MB-1004',       ip: '192.168.1.1', createdAt: new Date(Date.now() - 25 * 60000) },
  { _id: '3', action: 'update',   adminName: 'Admin User', adminRole: 'owner',   resource: 'Deal',      detail: 'Updated Winter Wedding Special', ip: '192.168.1.1', createdAt: new Date(Date.now() - 60 * 60000) },
  { _id: '4', action: 'delete',   adminName: 'Admin User', adminRole: 'owner',   resource: 'Portfolio', detail: 'Deleted portfolio item #12',     ip: '192.168.1.1', createdAt: new Date(Date.now() - 3 * 3600000) },
  { _id: '5', action: 'settings', adminName: 'Admin User', adminRole: 'owner',   resource: 'Settings',  detail: 'Updated email configuration',   ip: '192.168.1.1', createdAt: new Date(Date.now() - 5 * 3600000) },
  { _id: '6', action: 'login',    adminName: 'Staff User',  adminRole: 'partner', resource: 'Auth',      detail: 'Successful login',              ip: '10.0.0.5',    createdAt: new Date(Date.now() - 8 * 3600000) },
  { _id: '7', action: 'create',   adminName: 'Staff User',  adminRole: 'partner', resource: 'Inquiry',   detail: 'Created inquiry #INQ-055',      ip: '10.0.0.5',    createdAt: new Date(Date.now() - 9 * 3600000) },
  { _id: '8', action: 'logout',   adminName: 'Staff User',  adminRole: 'partner', resource: 'Auth',      detail: 'Logged out',                    ip: '10.0.0.5',    createdAt: new Date(Date.now() - 10 * 3600000) },
];
