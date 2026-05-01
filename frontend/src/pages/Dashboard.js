import React, { useState, useEffect, useCallback } from 'react';
import { eventsAPI, alertsAPI, cameraAPI, detectionAPI } from '../utils/api';
import { StatCard, Card, Badge, Grid, SectionHeader, Spinner, Empty } from '../components/UI';
import { format } from 'date-fns';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const REFRESH_MS = 8000;

function severityColor(s) {
  return { critical:'#ef4444', high:'#ef4444', medium:'#f59e0b', low:'#22c55e' }[s] || '#7a909f';
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
      padding: '8px 12px', borderRadius: '6px', fontSize: '12px',
      fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [streamStatus, setStreamStatus] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [statsRes, alertsRes, eventsRes, camsRes, streamRes] = await Promise.allSettled([
        eventsAPI.stats(),
        alertsAPI.list({ limit: 6 }),
        eventsAPI.list({ limit: 8 }),
        cameraAPI.list(),
        detectionAPI.status(),
      ]);

      if (statsRes.status === 'fulfilled')  setStats(statsRes.value.data);
      if (alertsRes.status === 'fulfilled') setRecentAlerts(alertsRes.value.data);
      if (eventsRes.status === 'fulfilled') setRecentEvents(eventsRes.value.data);
      if (camsRes.status === 'fulfilled')   setCameras(camsRes.value.data);
      if (streamRes.status === 'fulfilled') setStreamStatus(streamRes.value.data);

      // Build simple hourly chart data from events
      if (eventsRes.status === 'fulfilled') {
        const events = eventsRes.value.data;
        const hourMap = {};
        events.forEach(e => {
          const h = format(new Date(e.timestamp), 'HH:00');
          hourMap[h] = (hourMap[h] || 0) + 1;
        });
        const cd = Object.entries(hourMap)
          .sort((a,b) => a[0].localeCompare(b[0]))
          .map(([h, c]) => ({ time: h, detections: c }));
        setChartData(cd);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  const activeCams = streamStatus.filter(s => s.is_running).length;

  return (
    <div>
      <SectionHeader
        title="System Overview"
        sub="Real-time surveillance intelligence dashboard"
      />

      {loading ? <Spinner /> : (
        <>
          {/* ── Stat Cards ── */}
          <Grid cols={4} gap={14} style={{ marginBottom: 20 }}>
            <StatCard
              label="Total Detections"
              value={stats?.total ?? 0}
              sub="All time"
              color="var(--cyan)"
              icon="◎"
            />
            <StatCard
              label="Person Intrusions"
              value={stats?.persons ?? 0}
              sub="Highest priority"
              color="var(--accent)"
              icon="⚠"
            />
            <StatCard
              label="Active Cameras"
              value={activeCams}
              sub={`of ${cameras.length} registered`}
              color="var(--success)"
              icon="◉"
            />
            <StatCard
              label="Unresolved"
              value={stats?.unresolved ?? 0}
              sub="Needs attention"
              color="var(--warning)"
              icon="!"
            />
          </Grid>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            {/* ── Detection Trend Chart ── */}
            <Card title="Detection Activity">
              {chartData.length === 0 ? (
                <Empty message="No detection data yet" icon="📉" />
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="var(--cyan)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="detections" stroke="var(--cyan)" fill="url(#grad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* ── Detection Breakdown ── */}
            <Card title="Detection Breakdown">
              {!stats ? (
                <Empty message="No data" />
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={[
                    { name: 'Persons',  value: stats.persons  ?? 0, fill: '#ef4444' },
                    { name: 'Vehicles', value: stats.vehicles ?? 0, fill: '#3b82f6' },
                    { name: 'Objects',  value: stats.objects  ?? 0, fill: '#f59e0b' },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)', fontFamily: 'var(--font-display)' }} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[3,3,0,0]}>
                      {[{ fill:'#ef4444' },{ fill:'#3b82f6' },{ fill:'#f59e0b' }].map((e,i) => (
                        <rect key={i} fill={e.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* ── Recent Alerts ── */}
            <Card title="Recent Alerts" action={
              <a href="/alerts" style={{ fontSize: '11px', color: 'var(--cyan)', textDecoration: 'none', fontFamily: 'var(--font-mono)' }}>
                View All →
              </a>
            }>
              {recentAlerts.length === 0 ? (
                <Empty message="No alerts" icon="✓" />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {recentAlerts.map(a => (
                    <div key={a.id} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 10px', borderRadius: 5,
                      background: a.is_read ? 'transparent' : 'rgba(224,48,48,0.05)',
                      border: `1px solid ${a.is_read ? 'transparent' : 'rgba(224,48,48,0.12)'}`,
                    }}>
                      <div style={{
                        width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                        background: severityColor(a.severity),
                        boxShadow: `0 0 6px ${severityColor(a.severity)}`,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {a.message}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                          {format(new Date(a.timestamp), 'dd MMM HH:mm:ss')}
                        </div>
                      </div>
                      <Badge label={a.severity} type={a.severity} />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* ── Camera Status ── */}
            <Card title="Camera Status">
              {cameras.length === 0 ? (
                <Empty message="No cameras configured" icon="⊞" />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {cameras.map(cam => {
                    const ss = streamStatus.find(s => s.camera_id === cam.id);
                    const running = ss?.is_running;
                    return (
                      <div key={cam.id} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '8px 10px', borderRadius: 5,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border)',
                      }}>
                        <div style={{
                          width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                          background: running ? 'var(--success)' : 'var(--text-muted)',
                          boxShadow: running ? '0 0 6px var(--success)' : 'none',
                          animation: running ? 'pulse-red 2s infinite' : 'none',
                        }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>{cam.name}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {cam.location || cam.source}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <Badge label={running ? 'LIVE' : 'OFFLINE'} type={running ? 'active' : 'inactive'} />
                          {ss?.fps > 0 && (
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                              {ss.fps} fps
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
