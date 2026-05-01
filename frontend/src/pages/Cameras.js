import React, { useState, useEffect, useCallback } from 'react';
import { cameraAPI, detectionAPI } from '../utils/api';
import { Card, Badge, Btn, Input, SectionHeader, Spinner, Empty, Grid, StatCard } from '../components/UI';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function AddCameraForm({ onAdded }) {
  const [name,     setName]     = useState('');
  const [source,   setSource]   = useState('');
  const [location, setLocation] = useState('');
  const [loading,  setLoading]  = useState(false);

  const submit = async () => {
    if (!name.trim() || !source.trim()) {
      toast.error('Name and source are required'); return;
    }
    setLoading(true);
    try {
      await cameraAPI.add({ name: name.trim(), source: source.trim(), location: location.trim() });
      toast.success(`Camera "${name}" added and stream started!`);
      setName(''); setSource(''); setLocation('');
      onAdded();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to add camera');
    } finally { setLoading(false); }
  };

  return (
    <Card title="Add New Camera" style={{ marginBottom: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 5, letterSpacing: '1px' }}>
            CAMERA NAME *
          </label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Gate Camera 1" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 5, letterSpacing: '1px' }}>
            SOURCE *
          </label>
          <Input
            value={source}
            onChange={e => setSource(e.target.value)}
            placeholder="0 (webcam) or rtsp://ip:port/stream"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 5, letterSpacing: '1px' }}>
            LOCATION
          </label>
          <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. North Gate" />
        </div>
        <Btn onClick={submit} disabled={loading} style={{ padding: '9px 20px', marginTop: 0 }}>
          {loading ? '...' : '+ Add'}
        </Btn>
      </div>

      <div style={{
        marginTop: 12, padding: '10px 14px', background: 'var(--bg-elevated)',
        borderRadius: 5, border: '1px solid var(--border)',
      }}>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', lineHeight: 1.8 }}>
          <strong style={{ color: 'var(--text-secondary)' }}>Source examples:</strong><br />
          &nbsp;&nbsp;<span style={{ color: 'var(--cyan)' }}>0</span> — Built-in webcam &nbsp;|&nbsp;
          <span style={{ color: 'var(--cyan)' }}>1</span> — External USB webcam<br />
          &nbsp;&nbsp;<span style={{ color: 'var(--cyan)' }}>rtsp://admin:password@192.168.1.100:554/stream</span> — IP Camera (RTSP)<br />
          &nbsp;&nbsp;<span style={{ color: 'var(--cyan)' }}>http://192.168.1.100:8080/video</span> — HTTP stream
        </p>
      </div>
    </Card>
  );
}

export default function Cameras() {
  const [cameras,      setCameras]      = useState([]);
  const [streamStatus, setStreamStatus] = useState([]);
  const [loading,      setLoading]      = useState(true);

  const load = useCallback(async () => {
    try {
      const [camRes, ssRes] = await Promise.allSettled([cameraAPI.list(), detectionAPI.status()]);
      if (camRes.status === 'fulfilled')  setCameras(camRes.value.data);
      if (ssRes.status === 'fulfilled')   setStreamStatus(ssRes.value.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => detectionAPI.status().then(r => setStreamStatus(r.data)).catch(()=>{}), 5000);
    return () => clearInterval(t);
  }, [load]);

  const toggleCamera = async (cam) => {
    const ss = streamStatus.find(s => s.camera_id === cam.id);
    try {
      if (ss?.is_running) {
        await cameraAPI.stop(cam.id);
        toast.success(`Camera "${cam.name}" stopped`);
      } else {
        await cameraAPI.start(cam.id);
        toast.success(`Camera "${cam.name}" started`);
      }
      load();
    } catch { toast.error('Failed to toggle camera'); }
  };

  const removeCamera = async (cam) => {
    if (!window.confirm(`Remove camera "${cam.name}"?`)) return;
    try {
      await cameraAPI.remove(cam.id);
      toast.success(`Camera "${cam.name}" removed`);
      load();
    } catch { toast.error('Failed to remove camera'); }
  };

  const totalActive = streamStatus.filter(s => s.is_running).length;

  return (
    <div>
      <SectionHeader title="Camera Management" sub="Configure webcam and IP camera sources" />

      <Grid cols={3} gap={12} style={{ marginBottom: 20 }}>
        <StatCard label="Total Cameras"  value={cameras.length} color="var(--cyan)"    icon="⊞" />
        <StatCard label="Active Streams" value={totalActive}    color="var(--success)"  icon="◉" />
        <StatCard label="Offline"        value={cameras.length - totalActive} color="var(--warning)" icon="⊘" />
      </Grid>

      <AddCameraForm onAdded={load} />

      <Card title="Registered Cameras">
        {loading ? <Spinner /> : cameras.length === 0 ? (
          <Empty message="No cameras registered yet" icon="⊞" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {/* Header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '50px 1fr 200px 120px 80px 80px 120px',
              gap: 10, padding: '8px 12px',
              fontFamily: 'var(--font-mono)', fontSize: '10px',
              color: 'var(--text-muted)', letterSpacing: '1.5px', textTransform: 'uppercase',
              borderBottom: '1px solid var(--border)',
            }}>
              <div>ID</div><div>Name</div><div>Source</div>
              <div>Location</div><div>FPS</div><div>Status</div><div style={{textAlign:'right'}}>Actions</div>
            </div>

            {cameras.map((cam, i) => {
              const ss = streamStatus.find(s => s.camera_id === cam.id);
              const running = ss?.is_running;
              return (
                <div key={cam.id} style={{
                  display: 'grid', gridTemplateColumns: '50px 1fr 200px 120px 80px 80px 120px',
                  gap: 10, padding: '12px 12px', alignItems: 'center',
                  borderBottom: i < cameras.length-1 ? '1px solid var(--border)' : 'none',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={ev => ev.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                    {String(cam.id).padStart(2,'0')}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{cam.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                      Added {format(new Date(cam.created_at), 'dd MMM yyyy')}
                    </div>
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan-dim)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {cam.source}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {cam.location || '—'}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: running ? 'var(--success)' : 'var(--text-muted)' }}>
                    {running ? `${ss?.fps || 0}` : '—'}
                  </div>
                  <div>
                    <Badge label={running ? 'LIVE' : 'OFF'} type={running ? 'active' : 'inactive'} />
                  </div>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    <Btn
                      variant={running ? 'secondary' : 'ghost'}
                      onClick={() => toggleCamera(cam)}
                      style={{ padding: '4px 10px', fontSize: '11px' }}
                    >
                      {running ? '⏹ Stop' : '▶ Start'}
                    </Btn>
                    <Btn variant="danger" onClick={() => removeCamera(cam)}
                      style={{ padding: '4px 10px', fontSize: '11px' }}>
                      ✕
                    </Btn>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
