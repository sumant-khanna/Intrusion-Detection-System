import React, { useState, useEffect, useCallback } from 'react';
import { eventsAPI } from '../utils/api';
import { Card, Badge, Btn, SectionHeader, Spinner, Empty } from '../components/UI';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const TYPE_OPTIONS = ['all', 'person', 'car', 'truck', 'motorcycle', 'bicycle', 'backpack', 'handbag', 'suitcase'];

function typeColor(t) {
  if (['person'].includes(t)) return 'person';
  if (['car','truck','bus','motorcycle','bicycle'].includes(t)) return 'vehicle';
  return 'object';
}

function SnapshotModal({ url, onClose }) {
  if (!url) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 8, overflow: 'hidden', maxWidth: '80vw', maxHeight: '80vh',
      }}>
        <div style={{
          padding: '10px 16px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>
            DETECTION SNAPSHOT
          </span>
          <Btn variant="secondary" onClick={onClose} style={{ padding: '4px 10px' }}>✕</Btn>
        </div>
        <img src={url} alt="snapshot" style={{ maxWidth: '100%', maxHeight: '70vh', display: 'block' }} />
      </div>
    </div>
  );
}

export default function EventLog() {
  const [events, setEvents]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [snapshot, setSnapshot]   = useState(null);
  const [page, setPage]           = useState(0);
  const PAGE_SIZE = 20;

  const load = useCallback(async () => {
    try {
      const params = { limit: PAGE_SIZE, offset: page * PAGE_SIZE };
      if (filterType !== 'all') params.detection_type = filterType;
      const res = await eventsAPI.list(params);
      setEvents(res.data);
    } catch { toast.error('Failed to load events'); }
    finally  { setLoading(false); }
  }, [filterType, page]);

  useEffect(() => { load(); }, [load]);

  const markResolved = async (id) => {
    try {
      await eventsAPI.update(id, { resolved: true });
      setEvents(ev => ev.map(e => e.id === id ? { ...e, resolved: true } : e));
      toast.success('Marked as resolved');
    } catch { toast.error('Failed to update'); }
  };

  const deleteEvent = async (id) => {
    try {
      await eventsAPI.delete(id);
      setEvents(ev => ev.filter(e => e.id !== id));
      toast.success('Event deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <SectionHeader title="Event Log" sub="All detected intrusion events with timestamps and snapshots" />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {TYPE_OPTIONS.map(t => (
          <Btn key={t} variant={filterType === t ? 'primary' : 'secondary'}
            onClick={() => { setFilterType(t); setPage(0); }}
            style={{ padding: '5px 12px', fontSize: '11px' }}>
            {t.toUpperCase()}
          </Btn>
        ))}
        <Btn variant="ghost" onClick={load} style={{ padding: '5px 12px', marginLeft: 'auto' }}>
          ↺ Refresh
        </Btn>
      </div>

      <Card>
        {loading ? <Spinner /> : events.length === 0 ? (
          <Empty message="No events found" icon="✓" />
        ) : (
          <>
            {/* Table Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '60px 120px 1fr 90px 90px 80px 120px',
              gap: 8, padding: '8px 12px',
              borderBottom: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)', fontSize: '10px',
              color: 'var(--text-muted)', letterSpacing: '1.5px', textTransform: 'uppercase',
            }}>
              <div>ID</div>
              <div>Camera</div>
              <div>Timestamp</div>
              <div>Type</div>
              <div>Confidence</div>
              <div>Status</div>
              <div style={{ textAlign: 'right' }}>Actions</div>
            </div>

            {/* Rows */}
            {events.map((e, i) => (
              <div key={e.id} style={{
                display: 'grid',
                gridTemplateColumns: '60px 120px 1fr 90px 90px 80px 120px',
                gap: 8, padding: '10px 12px',
                borderBottom: i < events.length-1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
                background: e.resolved ? 'transparent' : 'rgba(224,48,48,0.03)',
                transition: 'background 0.15s',
              }}
              onMouseEnter={ev => ev.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={ev => ev.currentTarget.style.background = e.resolved ? 'transparent' : 'rgba(224,48,48,0.03)'}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                  #{e.id}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {e.camera_name || `CAM-${e.camera_id}`}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {format(new Date(e.timestamp), 'dd MMM yyyy  HH:mm:ss')}
                </div>
                <div><Badge label={e.detection_type} type={typeColor(e.detection_type)} /></div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: '12px',
                  color: e.confidence > 0.8 ? 'var(--accent)' : 'var(--text-primary)',
                }}>
                  {(e.confidence * 100).toFixed(0)}%
                </div>
                <div>
                  <Badge label={e.resolved ? 'Resolved' : 'Active'} type={e.resolved ? 'resolved' : 'high'} />
                </div>
                <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  {e.snapshot_path && (
                    <Btn variant="ghost" onClick={() => setSnapshot(`${API_BASE}${e.snapshot_path}`)}
                      style={{ padding: '3px 8px', fontSize: '10px' }}>
                      📷
                    </Btn>
                  )}
                  {!e.resolved && (
                    <Btn variant="secondary" onClick={() => markResolved(e.id)}
                      style={{ padding: '3px 8px', fontSize: '10px' }}>
                      ✓
                    </Btn>
                  )}
                  <Btn variant="danger" onClick={() => deleteEvent(e.id)}
                    style={{ padding: '3px 8px', fontSize: '10px' }}>
                    ✕
                  </Btn>
                </div>
              </div>
            ))}

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 14 }}>
              <Btn variant="secondary" onClick={() => setPage(p => Math.max(0, p-1))} disabled={page === 0}
                style={{ padding: '5px 14px' }}>
                ← Prev
              </Btn>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', alignSelf: 'center' }}>
                Page {page + 1}
              </span>
              <Btn variant="secondary" onClick={() => setPage(p => p+1)} disabled={events.length < PAGE_SIZE}
                style={{ padding: '5px 14px' }}>
                Next →
              </Btn>
            </div>
          </>
        )}
      </Card>

      <SnapshotModal url={snapshot} onClose={() => setSnapshot(null)} />
    </div>
  );
}
