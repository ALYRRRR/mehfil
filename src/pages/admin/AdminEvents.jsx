import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Calendar, Plus, Eye, Edit2, MapPin, Clock, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const card = { background: 'linear-gradient(145deg,#FCFAF6 0%,#F6F1E9 100%)', border: '1px solid var(--border)', borderRadius: '20px', boxShadow: 'var(--shadow-card)' };

const STATUS_STYLE = {
  upcoming:   { bg: 'rgba(197,166,107,.12)', color: '#8B6914' },
  ongoing:    { bg: 'rgba(74,120,54,.12)',   color: '#3A7832' },
  completed:  { bg: 'rgba(80,88,44,.12)',    color: '#41491F' },
  cancelled:  { bg: 'rgba(220,38,38,.1)',    color: '#c0392b' },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function AdminEvents() {
  const { getAuthHeaders } = useAdminAuth();
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res  = await fetch('/api/events', { headers: getAuthHeaders() });
        const json = await res.json();
        if (json.success) setEvents(json.data || []);
        else setEvents(DEMO_EVENTS);
      } catch { setEvents(DEMO_EVENTS); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: 'var(--text)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 600, color: 'var(--heading)', margin: '0 0 4px' }}>Events</h1>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>{events.length} event records</p>
        </div>
        <button className="btn btn-primary" style={{ minHeight: '44px', gap: '8px' }}>
          <Plus size={15} /> New Event
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '56px', textAlign: 'center', color: 'var(--muted)' }}><div style={{ width: '36px', height: '36px', border: '2px solid var(--border)', borderTop: '2px solid var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }} />Loading events…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {events.map((ev) => {
            const sc = STATUS_STYLE[ev.status] || STATUS_STYLE.upcoming;
            return (
              <div key={ev._id} style={{ ...card, padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '17px', fontWeight: 600, color: 'var(--heading)', marginBottom: '4px' }}>{ev.title}</div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: sc.bg, color: sc.color, fontSize: '10px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px', textTransform: 'capitalize' }}>
                      {ev.status || 'upcoming'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button title="View" style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--olive-medium)' }}><Eye size={12} /></button>
                    <button title="Edit" style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--pearl)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--olive-medium)' }}><Edit2 size={12} /></button>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {[
                    { icon: Calendar, label: fmtDate(ev.eventDate || ev.date) },
                    { icon: Clock,    label: ev.time || 'Time TBD' },
                    { icon: MapPin,   label: ev.venue || ev.location || 'Venue TBD' },
                    { icon: Users,    label: `${ev.guestCount || ev.capacity || 0} guests` },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--muted)' }}>
                      <Icon size={12} style={{ flexShrink: 0 }} /> {label}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

const DEMO_EVENTS = [
  { _id:'1', title:'Ayesha & Omar Wedding', status:'upcoming', eventDate:'2026-12-15', time:'5:00 PM', venue:'Pearl Continental, Lahore', guestCount:350 },
  { _id:'2', title:'Tech Corp Annual Gala', status:'completed', eventDate:'2026-10-20', time:'7:00 PM', venue:'Serena Hotel, Islamabad', guestCount:200 },
  { _id:'3', title:'Sara\'s Birthday Soiree', status:'upcoming', eventDate:'2026-11-30', time:'8:00 PM', venue:'Private Villa, DHA', guestCount:80 },
  { _id:'4', title:'Zara & Ali Anniversary', status:'upcoming', eventDate:'2027-01-20', time:'6:30 PM', venue:'Luxe Banquet Hall', guestCount:120 },
];
