import { NavLink, Outlet, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: 'Overview', icon: '⌂', end: true },
  { to: '/rooms', label: 'Rooms', icon: '▦' },
  { to: '/customers', label: 'Customers', icon: '♙' },
  { to: '/bookings', label: 'Bookings', icon: '◷' }
];

const titles = {
  '/': ['Overview', 'A clear view of your hotel at a glance'],
  '/rooms': ['Room management', 'Manage room availability and details'],
  '/customers': ['Customer management', 'Keep guest information organised'],
  '/bookings': ['Booking management', 'Review stays and manage reservations']
};

export default function AppLayout() {
  const location = useLocation();
  const [title, subtitle] = titles[location.pathname] || titles['/'];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">H</div>
          <div><strong>Harbor House</strong><span>HOTEL MANAGEMENT</span></div>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="footer-line" />
          <div className="profile-row"><div className="avatar">HH</div><div><strong>Hotel Admin</strong><span>Property manager</span></div></div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark small">H</span><strong>Harbor House</strong></div>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{title}</strong></div>
          <div className="topbar-right"><span className="today-label">Property dashboard</span><div className="top-avatar">HA</div></div>
        </header>
        <div className="page-wrap">
          <div className="page-heading"><div><div className="eyebrow">HARBOR HOUSE · OPERATIONS</div><h1>{title}</h1><p>{subtitle}</p></div></div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
