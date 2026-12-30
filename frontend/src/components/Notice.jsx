export function Notice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`notice notice-${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
      <span>{notice.message}</span>
      <button type="button" aria-label="Dismiss message" onClick={onClose}>×</button>
    </div>
  );
}

export function StatusBadge({ children }) {
  const style = String(children || '').toLowerCase().replaceAll(' ', '-');
  return <span className={`status-badge status-${style}`}>{children || '—'}</span>;
}

export function Loading({ label = 'Loading records…' }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function EmptyState({ title, detail }) {
  return <div className="empty-state"><div className="empty-icon">⌁</div><h3>{title}</h3><p>{detail}</p></div>;
}

export function LoadError({ label, onRetry }) {
  return <div className="load-error"><h3>Could not load {label}</h3><p>Check that the backend is running, then try again.</p><button className="secondary-button" onClick={onRetry}>Try again</button></div>;
}
