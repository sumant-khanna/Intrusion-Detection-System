import React, { useState, useEffect, useRef } from 'react';
import { cameraAPI, detectionAPI } from '../utils/api';
import { Card, Badge, Btn, Empty, SectionHeader, Spinner } from '../components/UI';
import { format } from 'date-fns';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function CameraFeed({ camera, streamStatus }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const imgRef = useRef(null);

  const ss = streamStatus.find(s => s.camera_id === camera.id);
  const isRunning = ss?.is_running;
  const streamUrl = `${API_BASE}/api/detection/stream/${camera.id}`;

  const handleLoad  = () => { setLoading(false); setError(false); };
  const handleError = () => { setLoading(false); setError(true); };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Feed header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: isRunning ? 'var(--accent)' : 'var(--text-muted)',
            boxShadow: isRunning ? '0 0 8px var(--accent)' : 'none',
            animation: isRunning ? 'pulse-red 1.5s ease-in-out infinite' : 'none',
          }} />
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '13px',
            fontWeight: 600, letterSpacing: '1px', color: 'var(--text-primary)',
          }}>
            {camera.name}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {ss?.fps > 0 && (
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: '10px',
              color: 'var(--text-muted)',
            }}>{ss.fps}fps</span>
          )}
          <Badge label={isRunning ? 'LIVE' : 'OFFLINE'} type={isRunning ? 'active' : 'inactive'} />
        </div>
      </div>

      {/* Video frame */}
      <div style={{
        position: 'relative', background: '#000',
        aspectRatio: '16/9', overflow: 'hidden',
      }}>
        {/* Scan-line effect */}
        {isRunning && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 2,
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
            pointerEvents: 'none',
          }} />
        )}

        {/* Corner markers (tactical UI) */}
        {['topLeft','topRight','bottomLeft','bottomRight'].map(pos => (
          <div key={pos} style={{
            position: 'absolute', width: 14, height: 14, zIndex: 3,
            borderColor: 'var(--accent)', borderStyle: 'solid',
            borderWidth: pos.includes('top') ? (pos.includes('Left') ? '2px 0 0 2px' : '2px 2px 0 0')
                                             : (pos.includes('Left') ? '0 0 2px 2px' : '0 2px 2px 0'),
            top:    pos.includes('top')    ? 8 : 'auto',
            bottom: pos.includes('bottom') ? 8 : 'auto',
            left:   pos.includes('Left')   ? 8 : 'auto',
            right:  pos.includes('Right')  ? 8 : 'auto',
          }} />
        ))}

        {isRunning ? (
          <>
            {loading && (
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                background: '#000', zIndex: 1,
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    width: 24, height: 24, border: '2px solid #333',
                    borderTop: '2px solid var(--accent)', borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite', margin: '0 auto 8px',
                  }} />
                  <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    CONNECTING...
                  </span>
                </div>
              </div>
            )}
            {error ? (
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center', background: '#0a0a0a',
              }}>
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '24px', marginBottom: 8 }}>⊘</div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>FEED UNAVAILABLE</div>
                </div>
              </div>
            ) : (
              <img
                ref={imgRef}
                src={streamUrl}
                alt={`Camera ${camera.name}`}
                onLoad={handleLoad}
                onError={handleError}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  display: loading ? 'none' : 'block',
                }}
              />
            )}
          </>
        ) : (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center', background: '#050a0e',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', marginBottom: 8, opacity: 0.3 }}>◉</div>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>CAMERA OFFLINE</div>
              <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                Start camera from the Cameras page
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer info */}
      <div style={{
        padding: '8px 14px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderTop: '1px solid var(--border)',
      }}>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {camera.location || 'No location set'}
        </span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          CAM-{String(camera.id).padStart(2,'0')}
        </span>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function LiveFeed() {
  const [cameras, setCameras]         = useState([]);
  const [streamStatus, setStreamStatus] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [gridCols, setGridCols]       = useState(2);

  const load = async () => {
    try {
      const [camRes, ssRes] = await Promise.allSettled([
        cameraAPI.list(),
        detectionAPI.status(),
      ]);
      if (camRes.status === 'fulfilled')  setCameras(camRes.value.data);
      if (ssRes.status === 'fulfilled')   setStreamStatus(ssRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(() => detectionAPI.status().then(r => setStreamStatus(r.data)).catch(() => {}), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <SectionHeader title="Live Surveillance" sub="Real-time camera feeds with AI detection overlay" />
        <div style={{ display: 'flex', gap: 8 }}>
          {[1,2,3].map(n => (
            <Btn key={n} variant={gridCols===n ? 'primary' : 'secondary'} onClick={() => setGridCols(n)}
              style={{ padding: '6px 12px' }}>
              {n}×{n === 1 ? '1' : n === 2 ? '2' : '3'}
            </Btn>
          ))}
          <Btn variant="ghost" onClick={load} style={{ padding: '6px 14px' }}>↺ Refresh</Btn>
        </div>
      </div>

      {loading ? <Spinner /> : cameras.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '60vh', gap: 16,
        }}>
          <span style={{ fontSize: '40px', opacity: 0.2 }}>◉</span>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px', letterSpacing: '2px' }}>
            NO CAMERAS CONFIGURED
          </p>
          <a href="/cameras" style={{
            fontSize: '12px', color: 'var(--cyan)', textDecoration: 'none',
            fontFamily: 'var(--font-mono)', letterSpacing: '1px',
          }}>
            → Go to Cameras to add one
          </a>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
          gap: 14,
        }}>
          {cameras.map(cam => (
            <CameraFeed key={cam.id} camera={cam} streamStatus={streamStatus} />
          ))}
        </div>
      )}
    </div>
  );
}
