import React from 'react';

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, style, title, action }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: 'var(--shadow-card)',
      ...style,
    }}>
      {title && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--border)',
        }}>
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 600,
            letterSpacing: '2px', color: 'var(--text-secondary)', textTransform: 'uppercase',
          }}>{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color = 'var(--cyan)', icon }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderTop: `2px solid ${color}`,
      borderRadius: '8px',
      padding: '18px 20px',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{
            fontSize: '10px', letterSpacing: '2.5px', color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '8px',
          }}>{label}</div>
          <div style={{
            fontSize: '32px', fontFamily: 'var(--font-display)', fontWeight: 700,
            color: color, lineHeight: 1,
          }}>{value}</div>
          {sub && (
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              {sub}
            </div>
          )}
        </div>
        {icon && (
          <span style={{ fontSize: '22px', opacity: 0.4 }}>{icon}</span>
        )}
      </div>
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
const BADGE_COLORS = {
  high:     { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  critical: { bg: 'rgba(239,68,68,0.2)',    color: '#ff3333', border: 'rgba(239,68,68,0.5)' },
  medium:   { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  low:      { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  person:   { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  vehicle:  { bg: 'rgba(59,130,246,0.15)',  color: '#3b82f6', border: 'rgba(59,130,246,0.3)' },
  object:   { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  active:   { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  inactive: { bg: 'rgba(100,116,139,0.15)', color: '#64748b', border: 'rgba(100,116,139,0.3)' },
  resolved: { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
};

export function Badge({ label, type = 'medium' }) {
  const c = BADGE_COLORS[type] || BADGE_COLORS.medium;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: '4px',
      fontSize: '10px', fontFamily: 'var(--font-mono)',
      letterSpacing: '1px', textTransform: 'uppercase',
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>{label}</span>
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', style, disabled }) {
  const variants = {
    primary:   { background: 'var(--accent)', color: '#fff', border: 'none' },
    secondary: { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
    danger:    { background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' },
    ghost:     { background: 'transparent', color: 'var(--cyan)', border: '1px solid var(--border-accent)' },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '7px 16px', borderRadius: '5px', cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600,
        letterSpacing: '1.5px', textTransform: 'uppercase', transition: 'all 0.15s',
        opacity: disabled ? 0.5 : 1,
        ...variants[variant], ...style,
      }}
    >{children}</button>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ value, onChange, placeholder, type = 'text', style }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{
        background: 'var(--bg-input)', border: '1px solid var(--border)',
        borderRadius: '5px', padding: '8px 12px',
        color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: '13px',
        outline: 'none', width: '100%', transition: 'border-color 0.15s',
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = 'var(--cyan-dim)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function Empty({ message = 'No data available', icon = '◻' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '48px 0', gap: '12px',
    }}>
      <span style={{ fontSize: '28px', opacity: 0.3 }}>{icon}</span>
      <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px', letterSpacing: '1px' }}>
        {message.toUpperCase()}
      </p>
    </div>
  );
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <div style={{
        width: 28, height: 28, border: '2px solid var(--border)',
        borderTop: '2px solid var(--cyan)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h2 style={{
        fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700,
        letterSpacing: '2px', color: 'var(--text-primary)',
      }}>{title}</h2>
      {sub && <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px' }}>{sub}</p>}
    </div>
  );
}

// ─── Grid ─────────────────────────────────────────────────────────────────────
export function Grid({ children, cols = 4, gap = 16, style }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap,
      ...style,
    }}>{children}</div>
  );
}
