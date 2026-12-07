import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  Calendar, Users, TrendingUp, MessageSquare,
  ArrowUpRight, ArrowDownRight, CalendarCheck,
  Tag, Image, Sparkles, ExternalLink, Plus,
} from 'lucide-react';

/* ── Helpers ─────────────────────────────────────────────────── */
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const EVENT_LABELS = {
  weddings: 'Weddings', birthdays: 'Birthdays', anniversaries: 'Anniversaries',
  'corporate-events': 'Corporate', 'concerts-shows': 'Concerts', other: 'Other',
};
const STATUS_STYLE = {
  pending:   { bg: 'rgba(197,166,107,.12)', color: '#8B6914', dot: '#C5A66B' },
  confirmed: { bg: 'rgba(74,120,54,.12)',   color: '#3A7832', dot: '#5A9E4A' },
  completed: { bg: 'rgba(80,88,44,.12)',    color: '#41491F', dot: '#626D40' },
  cancelled: { bg: 'rgba(220,38,38,.1)',    color: '#c0392b', dot: '#EF4444' },
};
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtPKR  = (n) => n >= 1000000 ? `₨ ${(n/1000000).toFixed(1)}M` : n >= 1000 ? `₨ ${(n/1000).toFixed(0)}K` : `₨ ${n}`;

/* ── Stat Card ───────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, pct, prefix = '', suffix = '', iconBg, iconColor }) {
  const up = pct >= 0;
  return (
    <div className="stat-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="stat-ico" style={{ background: iconBg || 'rgba(197,166,107,.12)' }}>
          <Icon size={20} style={{ color: iconColor || 'var(--gold)' }} />
        </div>
        {pct !== undefined && (
          <span className={`stat-chip ${up ? 'up' : 'down'}`}>
            {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(pct)}%
          </span>
        )}
      </div>
      <div>
        <div className="stat-val">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </div>
        <div className="stat-lbl">{label}</div>
      </div>
    </div>
  );
}

/* ── Quick Action Card ───────────────────────────────────────── */
function QuickAction({ icon: Icon, label, desc, path, color }) {
  return (
    <Link
      to={path}
      style={{
        display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 18px',
        background: 'var(--grad-card)', border: '1px solid var(--border)',
        borderRadius: '16px', textDecoration: 'none', color: 'var(--text)',
        transition: 'transform .2s, box-shadow .2s, border-color .2s',
        boxShadow: 'var(--shadow-card)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 8px 24px rgba(72,59,35,.1), 0 0 0 1px ${color}30`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >
      <div style={{
        width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
        background: `${color}18`, display: 'grid', placeItems: 'center', color,
      }}>
        <Icon size={18} />
      </div>
      <div>
        <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', fontWeight: 600, color: 'var(--heading)' }}>{label}</div>
        <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{desc}</div>
      </div>
      <ArrowUpRight size={14} style={{ color: 'var(--muted)', marginLeft: 'auto', flexShrink: 0 }} />
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
═══════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const { adminUser, getAuthHeaders } = useAdminAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch('/api/admin/mehfil-stats', { headers: getAuthHeaders() });
        const json = await res.json();
        if (json.success) setData(json.data);
        else { setData(DEMO_DATA); setError(json.message || ''); }
      } catch (e) {
        setData(DEMO_DATA);
      } finally {
        setLoading(false);
      }
    })();
  }, [getAuthHeaders]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px', height: '40px', margin: '0 auto 16px',
            border: '2px solid var(--border)', borderTop: '2px solid var(--gold)',
            borderRadius: '50%', animation: 'spin .8s linear infinite',
          }} />
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '16px', color: 'var(--muted)' }}>
            Loading dashboard…
          </p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  const { stats = {}, monthlyBookings = [], eventsByType = [], recentBookings = [] } = data || {};

  /* ── Build monthly chart data ── */
  const now = new Date();
  const last12 = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return { year: d.getFullYear(), month: d.getMonth() + 1, label: MONTH_NAMES[d.getMonth()] };
  });
  const bookingCounts = last12.map(({ year, month }) => {
    const f = monthlyBookings.find((m) => m._id.year === year && m._id.month === month);
    return f ? f.count : 0;
  });

  const donutLabels = eventsByType.map((e) => EVENT_LABELS[e._id] || e._id);
  const donutSeries = eventsByType.map((e) => e.count);

  /* ── Chart configs ── */
  const barOptions = {
    chart: { id: 'bookings-bar', toolbar: { show: false }, background: 'transparent' },
    xaxis: {
      categories: last12.map((m) => m.label),
      labels: { style: { colors: 'var(--muted)', fontSize: '11px', fontFamily: '"Inter", sans-serif' } },
      axisBorder: { show: false }, axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: 'var(--muted)', fontSize: '11px', fontFamily: '"Inter", sans-serif' },
        formatter: (v) => Math.floor(v),
      },
      min: 0,
    },
    grid: { borderColor: 'var(--border)', strokeDashArray: 4, padding: { left: 0, right: 0 } },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark', type: 'vertical',
        gradientToColors: ['#303713'],
        stops: [0, 100],
        colorStops: [
          { offset: 0,   color: '#858D57', opacity: 1 },
          { offset: 30,  color: '#596332', opacity: 1 },
          { offset: 65,  color: '#41491F', opacity: 1 },
          { offset: 100, color: '#303713', opacity: 1 },
        ],
      },
    },
    colors: ['#626D40'],
    plotOptions: {
      bar: { borderRadius: 6, columnWidth: '50%' },
    },
    dataLabels: { enabled: false },
    tooltip: { theme: 'light', style: { fontFamily: '"Inter", sans-serif' } },
  };

  const donutOptions = {
    chart: { id: 'events-donut', toolbar: { show: false }, background: 'transparent' },
    labels: donutLabels.length ? donutLabels : ['No data'],
    colors: ['#626D40', '#C5A66B', '#A5B18C', '#343B16', '#D9BE8B', '#788151'],
    legend: { position: 'bottom', fontFamily: '"Inter", sans-serif', fontSize: '11px', labels: { colors: 'var(--text)' } },
    dataLabels: { enabled: true, style: { fontFamily: '"Inter", sans-serif', fontSize: '11px' } },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          labels: {
            show: true,
            total: { show: true, label: 'Total', style: { fontFamily: '"Playfair Display", serif', color: 'var(--muted)' } },
          },
        },
      },
    },
    stroke: { show: false },
    tooltip: { style: { fontFamily: '"Inter", sans-serif' } },
  };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>

      {/* ── Welcome Banner ──────────────────────────────────────── */}
      <div className="welcome-banner" style={{ marginBottom: '24px' }}>
        <img
          className="welcome-banner-img"
          src="/images/portfolio-featured.png"
          alt="Luxury event"
        />
        <div className="welcome-banner-overlay" />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{
            fontFamily: '"Inter", sans-serif', fontSize: '11px', fontWeight: 600,
            letterSpacing: '2px', color: 'var(--gold)', textTransform: 'uppercase',
            marginBottom: '8px',
          }}>
            Mehfil Admin
          </div>
          <h2 style={{
            fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600,
            color: 'var(--heading)', margin: '0 0 6px', lineHeight: 1.2,
          }}>
            Welcome Back, {adminUser?.name?.split(' ')[0] || 'Admin'} 👋
          </h2>
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
            Here's what's happening with Mehfil today.
          </p>
        </div>
      </div>

      {/* ── Stat Cards ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard
          icon={Calendar}
          label="Total Events"
          value={stats.totalEvents || 0}
          pct={stats.pctEvents}
          iconBg="rgba(80,88,44,.12)"
          iconColor="var(--olive)"
        />
        <StatCard
          icon={CalendarCheck}
          label="Total Bookings"
          value={stats.totalBookings || 0}
          pct={stats.pctBookings}
          iconBg="rgba(197,166,107,.14)"
          iconColor="var(--gold)"
        />
        <StatCard
          icon={Users}
          label="Total Clients"
          value={stats.totalClients || 0}
          iconBg="rgba(165,177,140,.15)"
          iconColor="var(--olive-muted)"
        />
        <StatCard
          icon={TrendingUp}
          label="Confirmed Revenue"
          value={stats.revenue ? fmtPKR(stats.revenue) : '—'}
          iconBg="rgba(74,120,54,.1)"
          iconColor="#5A9E4A"
        />
      </div>

      {/* ── Charts Row ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>

        {/* Bar chart */}
        <div style={{
          background: 'var(--grad-card)', border: '1px solid var(--border)',
          borderRadius: '20px', padding: '22px', boxShadow: 'var(--shadow-card)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '16px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>
                Event Bookings Overview
              </h3>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', margin: '3px 0 0' }}>
                Monthly booking counts
              </p>
            </div>
            <select style={{
              fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)',
              background: 'var(--pearl)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '5px 10px', cursor: 'pointer',
            }}>
              <option>Last 12 Months</option>
              <option>This Year</option>
              <option>Last Year</option>
            </select>
          </div>
          <ReactApexChart
            type="bar"
            options={barOptions}
            series={[{ name: 'Bookings', data: bookingCounts }]}
            height={240}
          />
        </div>

        {/* Donut chart */}
        <div style={{
          background: 'var(--grad-card)', border: '1px solid var(--border)',
          borderRadius: '20px', padding: '22px', boxShadow: 'var(--shadow-card)',
        }}>
          <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '16px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>
            Events by Type
          </h3>
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', margin: '0 0 16px' }}>
            Booking breakdown
          </p>
          {donutSeries.length > 0 ? (
            <ReactApexChart type="donut" options={donutOptions} series={donutSeries} height={240} />
          ) : (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '13px', flexDirection: 'column', gap: '8px' }}>
              <CalendarCheck size={28} style={{ opacity: .3 }} />
              No booking data yet
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Bookings Table ────────────────────────────────── */}
      <div style={{
        background: 'var(--grad-card)', border: '1px solid var(--border)',
        borderRadius: '20px', overflow: 'hidden', marginBottom: '24px',
        boxShadow: 'var(--shadow-card)',
      }}>
        <div style={{
          padding: '18px 24px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '16px', fontWeight: 600, color: 'var(--heading)', margin: 0 }}>
              Recent Bookings
            </h3>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '11px', color: 'var(--muted)', margin: '3px 0 0' }}>
              Latest 5 confirmed bookings
            </p>
          </div>
          <Link
            to="/admin/bookings"
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--olive-medium)', textDecoration: 'none', fontFamily: '"Inter", sans-serif', fontWeight: 500 }}
          >
            View all <ExternalLink size={11} />
          </Link>
        </div>

        {recentBookings.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', fontFamily: '"Inter", sans-serif' }}>
              <thead>
                <tr style={{ background: 'rgba(227,220,208,.35)' }}>
                  {['Booking ID', 'Client', 'Event Type', 'Event Date', 'Package', 'Status', 'Amount'].map((h) => (
                    <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: '10px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b, i) => {
                  const sc = STATUS_STYLE[b.status] || STATUS_STYLE.pending;
                  return (
                    <tr
                      key={b._id || i}
                      style={{ borderTop: '1px solid var(--border)', transition: 'background .15s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(197,166,107,.06)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <td style={{ padding: '13px 18px', color: 'var(--olive-medium)', fontWeight: 600 }}>{b.bookingId || '—'}</td>
                      <td style={{ padding: '13px 18px' }}>
                        <div style={{ fontWeight: 500, color: 'var(--heading)' }}>{b.clientName}</div>
                        <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '1px' }}>{b.clientEmail}</div>
                      </td>
                      <td style={{ padding: '13px 18px', color: 'var(--muted)' }}>{EVENT_LABELS[b.eventType] || b.eventType}</td>
                      <td style={{ padding: '13px 18px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDate(b.eventDate)}</td>
                      <td style={{ padding: '13px 18px', color: 'var(--muted)' }}>{b.packageName || '—'}</td>
                      <td style={{ padding: '13px 18px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '5px',
                          background: sc.bg, color: sc.color,
                          fontSize: '11px', fontWeight: 500, padding: '4px 10px', borderRadius: '20px',
                        }}>
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: sc.dot, flexShrink: 0 }} />
                          {b.status?.charAt(0).toUpperCase() + b.status?.slice(1)}
                        </span>
                      </td>
                      <td style={{ padding: '13px 18px', fontWeight: 600, color: 'var(--heading)' }}>
                        {b.totalAmount ? fmtPKR(b.totalAmount) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '56px', textAlign: 'center', color: 'var(--muted)' }}>
            <CalendarCheck size={32} style={{ marginBottom: '12px', opacity: .3 }} />
            <p style={{ margin: 0, fontSize: '14px' }}>No bookings yet</p>
            <p style={{ margin: '4px 0 0', fontSize: '12px' }}>Create your first booking in the Bookings section.</p>
          </div>
        )}
      </div>

      {/* ── Quick Actions ────────────────────────────────────────── */}
      <div>
        <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '16px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 14px' }}>
          Quick Actions
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <QuickAction icon={Plus}         label="New Inquiry"       desc="Log a client inquiry"        path="/admin/inquiries"  color="var(--olive)" />
          <QuickAction icon={CalendarCheck} label="New Booking"      desc="Create a booking record"     path="/admin/bookings"   color="var(--gold)" />
          <QuickAction icon={Tag}          label="Manage Deals"      desc="Active promotions & offers"  path="/admin/deals"      color="var(--champagne)" />
          <QuickAction icon={Image}        label="Update Portfolio"  desc="Add or edit portfolio items" path="/admin/portfolio"  color="var(--olive-muted)" />
        </div>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

/* ── Demo data for offline mode ──────────────────────────────── */
const DEMO_DATA = {
  stats: { totalEvents: 12, totalBookings: 8, totalClients: 24, revenue: 1420000, pctEvents: 20, pctBookings: 14 },
  monthlyBookings: [
    { _id: { year: 2026, month: 5 }, count: 1 }, { _id: { year: 2026, month: 6 }, count: 2 },
    { _id: { year: 2026, month: 7 }, count: 1 }, { _id: { year: 2026, month: 8 }, count: 3 },
    { _id: { year: 2026, month: 9 }, count: 2 }, { _id: { year: 2026, month: 10 }, count: 4 },
    { _id: { year: 2026, month: 11 }, count: 3 },
  ],
  eventsByType: [
    { _id: 'weddings', count: 4 }, { _id: 'birthdays', count: 2 },
    { _id: 'corporate-events', count: 3 }, { _id: 'anniversaries', count: 1 },
  ],
  recentBookings: [
    { bookingId: 'MB-1001', clientName: 'Ayesha Malik', clientEmail: 'ayesha@example.com', eventType: 'weddings', eventDate: new Date('2026-12-15'), packageName: 'The Signature Mehfil', status: 'confirmed', totalAmount: 450000 },
    { bookingId: 'MB-1002', clientName: 'Rayan Ahmed', clientEmail: 'rayan@example.com', eventType: 'birthdays', eventDate: new Date('2026-11-30'), packageName: 'The Intimate Mehfil', status: 'pending', totalAmount: 180000 },
    { bookingId: 'MB-1003', clientName: 'Sara Khan', clientEmail: 'sara@example.com', eventType: 'corporate-events', eventDate: new Date('2026-12-05'), packageName: 'The Sovereign Mehfil', status: 'completed', totalAmount: 850000 },
  ],
};
