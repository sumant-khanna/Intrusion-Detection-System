import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { alertsAPI, healthAPI } from '../utils/api';

const NAV = [
  { path: '/dashboard', label: 'Dashboard',  icon: '⬡' },
  { path: '/live',      label: 'Live Feed',   icon: '◉' },
  { path: '/events',    label: 'Event Log',   icon: '≡' },
  { path: '/alerts',    label: 'Alerts',      icon: '⚠' },
  { path: '/cameras',   label: 'Cameras',     icon: '⊞' },
];

const styles = {
  root: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
    background: 'var(--bg-base)',
  },
  sidebar: {
    width: 'var(--sidebar-w)',
    flexShrink: 0,
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '0',
    position: 'relative',
    zIndex: 10,
  },
  logo: {
    padding: '20px 20px 16px',
    borderBottom: '1px solid var(--border)',
  },
  logoTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '4px',
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: 'var(--accent)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontFamily: 'var(--font-mono)',
    color: '#fff',
    fontWeight: 700,
    flexShrink: 0,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontSize: '20px',
    fontWeight: 700,
    letterSpacing: '2px',
    color: 'var(--text-primary)',
    lineHeight: 1,
  },
  logoSub: {
    fontSize: '9px',
    letterSpacing: '3px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    textTransform: 'uppercase',
    paddingLeft: '42px',
  },
  nav: {
    flex: 1,
    padding: '16px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  navLabel: {
    fontSize: '9px',
    letterSpacing: '2.5px',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    padding: '8px 10px 4px',
    textTransform: 'uppercase',
  },
  statusBar: {
    padding: '14px 16px',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: (online) => ({
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: online ? 'var(--success)' : 'var(--danger)',
    boxShadow: online ? '0 0 6px var(--success)' : '0 0 6px var(--danger)',
    flexShrink: 0,
  }),
  statusText: {
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  topbar: {
    height: 'var(--topbar-h)',
    background: 'var(--bg-surface)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    flexShrink: 0,
  },
  pageTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '17px',
    fontWeight: 600,
    letterSpacing: '1.5px',
    color: 'var(--text-primary)',
    textTransform: 'uppercase',
  },
  topbarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  alertBadge: {
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '10px',
    fontFamily: 'var(--font-mono)',
    borderRadius: '10px',
    padding: '2px 8px',
    minWidth: '22px',
    textAlign: 'center',
  },
  clock: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-secondary)',
    letterSpacing: '1px',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
  },
};

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={styles.clock}>
      {time.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
      &nbsp;&nbsp;
      {time.toLocaleTimeString('en-IN', { hour12: false })}
    </span>
  );
}

export default function Layout({ children }) {
  const location = useLocation();
  const [online, setOnline] = useState(false);
  const [unread, setUnread] = useState(0);

  const currentPage = NAV.find(n => location.pathname.startsWith(n.path))?.label || 'System';

  useEffect(() => {
    const check = async () => {
      try { await healthAPI.check(); setOnline(true); }
      catch { setOnline(false); }
    };
    check();
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await alertsAPI.unreadCount();
        setUnread(res.data.count);
      } catch {}
    };
    fetchUnread();
    const t = setInterval(fetchUnread, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={styles.root}>
      {/* ── Sidebar ── */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoTop}>
            <div style={styles.logoIcon}>S</div>
            <span style={styles.logoText}>SENTINEL</span>
          </div>
          <div style={styles.logoSub}>Eye · Intrusion Detection</div>
        </div>

        <nav style={styles.nav}>
          <div style={styles.navLabel}>Navigation</div>
          {NAV.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontFamily: 'var(--font-display)',
                fontSize: '14px',
                fontWeight: 600,
                letterSpacing: '1px',
                transition: 'all 0.15s',
                background: isActive ? 'var(--accent-glow)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              })}
            >
              <span style={{ fontSize: '13px', width: 16, textAlign: 'center' }}>{item.icon}</span>
              {item.label}
              {item.path === '/alerts' && unread > 0 && (
                <span style={{ ...styles.alertBadge, marginLeft: 'auto' }}>{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={styles.statusBar}>
          <div style={styles.statusDot(online)} />
          <span style={styles.statusText}>
            {online ? 'API ONLINE' : 'API OFFLINE'}
          </span>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={styles.main}>
        <header style={styles.topbar}>
          <span style={styles.pageTitle}>{currentPage}</span>
          <div style={styles.topbarRight}>
            {unread > 0 && (
              <span style={styles.alertBadge}>
                ⚠ {unread} UNREAD
              </span>
            )}
            <Clock />
          </div>
        </header>
        <div style={styles.content}>{children}</div>
      </div>
    </div>
  );
}
