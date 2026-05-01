import React, { useState, useEffect, useCallback } from 'react';
import { alertsAPI } from '../utils/api';
import { Card, Badge, Btn, SectionHeader, Spinner, Empty } from '../components/UI';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Alerts() {
  const [alerts, setAlerts]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await alertsAPI.list({ limit: 100, unread_only: unreadOnly });
      setAlerts(res.data);
    } catch { toast.error('Failed to load alerts'); }
    finally  { setLoading(false); }
  }, [unreadOnly]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id) => {
    try {
      await alertsAPI.markRead(id);
      setAlerts(a => a.map(x => x.id === id ? { ...x, is_read: true } : x));
    } catch { toast.error('Failed'); }
  };

  const markAllRead = async () => {
    try {
      await alertsAPI.markAllRead();
      setAlerts(a => a.map(x => ({ ...x, is_read: true })));
      toast.success('All alerts marked as read');
    } catch { toast.error('Failed'); }
  };

  const deleteAlert = async (id) => {
    try {
      await alertsAPI.delete(id);
      setAlerts(a => a.filter(x => x.id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  const SEVERITY_ICON = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <SectionHeader title="Alert Centre" sub="Security notifications and intrusion warnings" />
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant={unreadOnly ? 'primary' : 'secondary'} onClick={() => setUnreadOnly(u => !u)}>
            {unreadOnly ? '◉ Unread' : '○ All'}
          </Btn>
          <Btn variant="ghost" onClick={markAllRead}>✓ Mark All Read</Btn>
          <Btn variant="ghost" onClick={load}>↺ Refresh</Btn>
        </div>
      </div>

      <Card>
        {loading ? <Spinner /> : alerts.length === 0 ? (
          <Empty message={unreadOnly ? 'No unread alerts' : 'No alerts'} icon="✓" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {alerts.map((a, i) => (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 14px',
                borderBottom: i < alerts.length-1 ? '1px solid var(--border)' : 'none',
                background: a.is_read ? 'transparent' : 'rgba(224,48,48,0.04)',
                transition: 'background 0.15s',
              }}
              onMouseEnter={ev => ev.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={ev => ev.currentTarget.style.background = a.is_read ? 'transparent' : 'rgba(224,48,48,0.04)'}
              >
                <span style={{ fontSize: '16px', flexShrink: 0 }}>
                  {SEVERITY_ICON[a.severity] || '⚪'}
                </span>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '13px', color: a.is_read ? 'var(--text-secondary)' : 'var(--text-primary)',
                    fontWeight: a.is_read ? 400 : 500, marginBottom: 3,
                  }}>
                    {a.message}
                  </div>
                  <div style={{
                    display: 'flex', gap: 12, alignItems: 'center',
                    fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)',
                  }}>
                    <span>{format(new Date(a.timestamp), 'dd MMM yyyy  HH:mm:ss')}</span>
                    <span>CAM-{a.camera_id}</span>
                    {a.event_id && <span>EVT-{a.event_id}</span>}
                  </div>
                </div>

                <Badge label={a.severity.toUpperCase()} type={a.severity} />

                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  {!a.is_read && (
                    <Btn variant="secondary" onClick={() => markRead(a.id)}
                      style={{ padding: '4px 10px', fontSize: '11px' }}>
                      ✓ Read
                    </Btn>
                  )}
                  <Btn variant="danger" onClick={() => deleteAlert(a.id)}
                    style={{ padding: '4px 10px', fontSize: '11px' }}>
                    ✕
                  </Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
