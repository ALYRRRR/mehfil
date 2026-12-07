import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import toast from 'react-hot-toast';
import { Search, RefreshCw, ChevronDown, Trash2, Eye, FileText } from 'lucide-react';

const C = { cardBg:'#FAFAF7', border:'#E9EDE5', text:'#252821', muted:'#74786D', accent:'#52633F', gold:'#C9AB6D', pageBg:'#F4F2ED' };

const STATUS_OPTS  = ['all','new','contacted','in-progress','converted','closed'];
const CAT_OPTS     = ['all','weddings','birthdays','anniversaries','corporate-events','concerts-shows','other'];
const STATUS_BADGE = {
  new:          { bg:'#ECFDF5', color:'#065F46', dot:'#10B981' },
  contacted:    { bg:'#EFF6FF', color:'#1E40AF', dot:'#3B82F6' },
  'in-progress':{ bg:'#FFF8E8', color:'#B45309', dot:'#F59E0B' },
  converted:    { bg:'#F0FDF4', color:'#166534', dot:'#22C55E' },
  closed:       { bg:'#F3F4F6', color:'#4B5563', dot:'#9CA3AF' },
};
const CAT_LABELS = { weddings:'Weddings', birthdays:'Birthdays', anniversaries:'Anniversaries', 'corporate-events':'Corporate', 'concerts-shows':'Concerts', other:'Other' };

function Badge({ status }) {
  const s = STATUS_BADGE[status] || STATUS_BADGE.new;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:'5px', background:s.bg, color:s.color, fontSize:'11px', fontWeight:500, padding:'3px 10px', borderRadius:'20px', whiteSpace:'nowrap' }}>
      <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:s.dot }} />
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}

export default function AdminInquiries() {
  const { getAuthHeaders } = useAdminAuth();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [status, setStatus]       = useState('all');
  const [category, setCategory]   = useState('all');
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [selected, setSelected]   = useState(null);
  const LIMIT = 15;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT, sort: '-createdAt' });
      if (search)   params.set('search', search);
      if (status !== 'all') params.set('status', status);
      if (category !== 'all') params.set('eventCategory', category);

      const res = await fetch(`/api/inquiries?${params}`, { headers: getAuthHeaders() });
      const json = await res.json();
      if (json.success) { setInquiries(json.data.inquiries); setTotal(json.data.total); }
    } catch { toast.error('Could not load inquiries'); }
    finally { setLoading(false); }
  }, [page, search, status, category, getAuthHeaders]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/inquiries/${id}/status`, { method:'PUT', headers:{ 'Content-Type':'application/json', ...getAuthHeaders() }, body: JSON.stringify({ status: newStatus }) });
      const json = await res.json();
      if (json.success) { toast.success('Status updated'); load(); if (selected?._id === id) setSelected(json.data); }
      else toast.error(json.message);
    } catch { toast.error('Update failed'); }
  };

  const deleteInquiry = async (id) => {
    if (!window.confirm('Delete this inquiry? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method:'DELETE', headers: getAuthHeaders() });
      if (res.ok) { toast.success('Inquiry deleted'); setSelected(null); load(); }
    } catch { toast.error('Delete failed'); }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—';
  const pages = Math.ceil(total / LIMIT);

  return (
    <div style={{ fontFamily:'Inter, sans-serif', color: C.text }}>
      {/* Header */}
      <div style={{ marginBottom:'24px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'22px', fontWeight:600, letterSpacing:'-0.02em' }}>Inquiries</h1>
          <p style={{ margin:'4px 0 0', fontSize:'13px', color:C.muted }}>{total} total inquiry{total !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={load} style={{ display:'flex', alignItems:'center', gap:'6px', padding:'8px 14px', background:C.cardBg, border:`1px solid ${C.border}`, borderRadius:'8px', fontSize:'13px', cursor:'pointer', color:C.muted }}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', marginBottom:'16px' }}>
        <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
          <Search size={14} style={{ position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', color:C.muted }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, email, reference…"
            style={{ width:'100%', padding:'9px 12px 9px 36px', border:`1px solid ${C.border}`, borderRadius:'8px', fontSize:'13px', background:C.cardBg, color:C.text, outline:'none', boxSizing:'border-box' }} />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          style={{ padding:'9px 32px 9px 12px', border:`1px solid ${C.border}`, borderRadius:'8px', fontSize:'13px', background:C.cardBg, color:C.text, cursor:'pointer', outline:'none', appearance:'none' }}>
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
          style={{ padding:'9px 32px 9px 12px', border:`1px solid ${C.border}`, borderRadius:'8px', fontSize:'13px', background:C.cardBg, color:C.text, cursor:'pointer', outline:'none', appearance:'none' }}>
          {CAT_OPTS.map(c => <option key={c} value={c}>{c === 'all' ? 'All Event Types' : CAT_LABELS[c] || c}</option>)}
        </select>
      </div>

      <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap:'16px' }}>
        {/* Table */}
        <div style={{ background:C.cardBg, border:`1px solid ${C.border}`, borderRadius:'12px', overflow:'hidden' }}>
          {loading ? (
            <div style={{ padding:'64px', textAlign:'center', color:C.muted }}>
              <div style={{ width:'28px', height:'28px', border:`2px solid ${C.border}`, borderTop:`2px solid ${C.accent}`, borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 10px' }} />
              Loading…
            </div>
          ) : inquiries.length === 0 ? (
            <div style={{ padding:'64px', textAlign:'center', color:C.muted }}>
              <FileText size={32} style={{ marginBottom:'12px', opacity:0.4 }} />
              <p style={{ margin:0 }}>No inquiries found</p>
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
                <thead>
                  <tr style={{ background:'#F4F2ED' }}>
                    {['Ref ID','Client','Event Type','Date Submitted','Preferred Date','Status','Actions'].map(h => (
                      <th key={h} style={{ padding:'10px 14px', textAlign:'left', fontSize:'11px', fontWeight:600, color:C.muted, letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map(inq => (
                    <tr key={inq._id} style={{ borderTop:`1px solid ${C.border}`, cursor:'pointer', background: selected?._id === inq._id ? '#F0F4EE' : 'transparent' }}
                      onMouseEnter={e => { if (selected?._id !== inq._id) e.currentTarget.style.background = '#F7F5EF'; }}
                      onMouseLeave={e => { if (selected?._id !== inq._id) e.currentTarget.style.background = 'transparent'; }}
                      onClick={() => setSelected(selected?._id === inq._id ? null : inq)}
                    >
                      <td style={{ padding:'11px 14px', color:C.accent, fontWeight:500 }}>{inq.referenceId}</td>
                      <td style={{ padding:'11px 14px' }}>
                        <div style={{ fontWeight:500 }}>{inq.fullName}</div>
                        <div style={{ fontSize:'11px', color:C.muted }}>{inq.email}</div>
                      </td>
                      <td style={{ padding:'11px 14px', color:C.muted }}>{CAT_LABELS[inq.eventCategory] || inq.eventCategory}</td>
                      <td style={{ padding:'11px 14px', color:C.muted, whiteSpace:'nowrap' }}>{fmtDate(inq.createdAt)}</td>
                      <td style={{ padding:'11px 14px', color:C.muted, whiteSpace:'nowrap' }}>{fmtDate(inq.preferredDate)}</td>
                      <td style={{ padding:'11px 14px' }}><Badge status={inq.status} /></td>
                      <td style={{ padding:'11px 14px' }}>
                        <button onClick={e => { e.stopPropagation(); deleteInquiry(inq._id); }}
                          style={{ background:'none', border:'none', cursor:'pointer', color:'#EF4444', padding:'4px', borderRadius:'4px' }} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ padding:'12px 16px', borderTop:`1px solid ${C.border}`, display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'12px', color:C.muted }}>
              <span>Page {page} of {pages} · {total} total</span>
              <div style={{ display:'flex', gap:'6px' }}>
                <button disabled={page<=1} onClick={() => setPage(p => p-1)} style={{ padding:'5px 12px', border:`1px solid ${C.border}`, borderRadius:'6px', background:C.cardBg, cursor:page<=1?'not-allowed':'pointer', opacity:page<=1?0.4:1, fontSize:'12px' }}>Prev</button>
                <button disabled={page>=pages} onClick={() => setPage(p => p+1)} style={{ padding:'5px 12px', border:`1px solid ${C.border}`, borderRadius:'6px', background:C.cardBg, cursor:page>=pages?'not-allowed':'pointer', opacity:page>=pages?0.4:1, fontSize:'12px' }}>Next</button>
              </div>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div style={{ background:C.cardBg, border:`1px solid ${C.border}`, borderRadius:'12px', padding:'20px', height:'fit-content', position:'sticky', top:'0' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <h3 style={{ margin:0, fontSize:'14px', fontWeight:600 }}>{selected.referenceId}</h3>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', cursor:'pointer', color:C.muted, fontSize:'18px' }}>×</button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'10px', fontSize:'13px', marginBottom:'16px' }}>
              {[
                ['Client', selected.fullName],
                ['Email', selected.email],
                ['Phone', selected.phone || '—'],
                ['Event', CAT_LABELS[selected.eventCategory] || selected.eventCategory],
                ['Preferred Date', fmtDate(selected.preferredDate)],
                ['Guests', selected.guestCount || '—'],
                ['Venue', selected.venue || '—'],
                ['Budget', selected.budget || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ display:'flex', gap:'10px' }}>
                  <span style={{ color:C.muted, minWidth:'100px', flexShrink:0 }}>{k}</span>
                  <span style={{ color:C.text, fontWeight:500 }}>{v}</span>
                </div>
              ))}
              {selected.requirements && (
                <div>
                  <span style={{ color:C.muted, display:'block', marginBottom:'4px' }}>Requirements</span>
                  <p style={{ margin:0, background:'#F4F2ED', padding:'10px', borderRadius:'6px', lineHeight:1.5 }}>{selected.requirements}</p>
                </div>
              )}
            </div>

            <div style={{ marginBottom:'16px' }}>
              <label style={{ fontSize:'11px', letterSpacing:'0.1em', color:C.muted, fontWeight:500, display:'block', marginBottom:'6px' }}>UPDATE STATUS</label>
              <select value={selected.status} onChange={e => updateStatus(selected._id, e.target.value)}
                style={{ width:'100%', padding:'9px 12px', border:`1px solid ${C.border}`, borderRadius:'8px', fontSize:'13px', background:C.cardBg, cursor:'pointer', outline:'none' }}>
                {STATUS_OPTS.filter(s => s !== 'all').map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>

            <button onClick={() => deleteInquiry(selected._id)}
              style={{ width:'100%', padding:'9px', background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:'8px', color:'#DC2626', fontSize:'13px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
              <Trash2 size={13} /> Delete Inquiry
            </button>
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
