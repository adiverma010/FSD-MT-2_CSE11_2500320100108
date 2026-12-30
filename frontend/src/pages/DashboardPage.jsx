import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api.js';
import { LoadError, Loading, Notice, StatusBadge } from '../components/Notice.jsx';

const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0);

export default function DashboardPage() {
  const [data, setData] = useState({ rooms: [], customers: [], bookings: [] });
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [rooms, customers, bookings] = await Promise.all([
        api.get('/rooms'), api.get('/customers'), api.get('/bookings')
      ]);
      setData({ rooms: rooms.data, customers: customers.data, bookings: bookings.data });
      setLoadFailed(false);
      setNotice(null);
    } catch (error) {
      setLoadFailed(true);
      setNotice({ type: 'error', message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const confirmed = data.bookings.filter((booking) => booking.bookingStatus === 'Confirmed').length;
  const cancelled = data.bookings.filter((booking) => booking.bookingStatus === 'Cancelled').length;
  const stats = [
    { label: 'Total rooms', value: data.rooms.length, icon: '▦', tone: 'blue', link: '/rooms' },
    { label: 'Total customers', value: data.customers.length, icon: '♙', tone: 'violet', link: '/customers' },
    { label: 'Total bookings', value: data.bookings.length, icon: '◷', tone: 'gold', link: '/bookings' },
    { label: 'Confirmed stays', value: confirmed, icon: '✓', tone: 'green', link: '/bookings' },
    { label: 'Cancelled bookings', value: cancelled, icon: '×', tone: 'rose', link: '/bookings' }
  ];

  return (
    <>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      {loading ? <Loading label="Loading your dashboard…" /> : loadFailed ? <LoadError label="dashboard statistics" onRetry={loadDashboard} /> : (
        <>
          <section className="welcome-card">
            <div className="welcome-copy"><span className="welcome-kicker">WELCOME BACK</span><h2>Your property, in good hands.</h2><p>Here’s what’s happening across your hotel today.</p><Link to="/bookings" className="welcome-link">Review bookings <span>→</span></Link></div>
            <div className="welcome-art" aria-hidden="true"><div className="sun-disc" /><div className="hotel-building"><div className="hotel-roof" /><div className="hotel-windows"><i /><i /><i /><i /><i /><i /></div></div><div className="plant"><i /><i /><b /></div></div>
          </section>

          <section className="stats-grid" aria-label="Property statistics">
            {stats.map((stat) => <Link className="stat-card" to={stat.link} key={stat.label}>
              <div className={`stat-icon stat-${stat.tone}`}>{stat.icon}</div><div className="stat-value">{stat.value}</div><div className="stat-label">{stat.label}</div>
            </Link>)}
          </section>

          <section className="dashboard-grid">
            <div className="panel availability-panel">
              <div className="panel-heading"><div><h2>Room availability</h2><p>Current room status from your records</p></div><Link className="text-link" to="/rooms">View rooms <span>→</span></Link></div>
              <div className="availability-content"><div className="availability-number">{data.rooms.filter((room) => room.status === 'Available').length}<span> / {data.rooms.length}</span></div><div className="availability-label">rooms available</div><div className="availability-bar"><span style={{ width: `${data.rooms.length ? data.rooms.filter((room) => room.status === 'Available').length / data.rooms.length * 100 : 0}%` }} /></div><div className="availability-foot"><span><i className="dot dot-available" />Available</span><span><i className="dot dot-maintenance" />Maintenance</span></div></div>
            </div>
            <div className="panel recent-panel">
              <div className="panel-heading"><div><h2>Recent bookings</h2><p>Latest reservations recorded</p></div><Link className="text-link" to="/bookings">All bookings <span>→</span></Link></div>
              {data.bookings.length ? <div className="mini-booking-list">{[...data.bookings].slice(-4).reverse().map((booking) => <div className="mini-booking" key={booking._id}><div className="mini-booking-icon">◷</div><div className="mini-booking-info"><strong>Booking #{String(booking._id).slice(-6).toUpperCase()}</strong><span>{new Date(booking.checkInDate).toLocaleDateString()} – {new Date(booking.checkOutDate).toLocaleDateString()}</span></div><StatusBadge>{booking.bookingStatus}</StatusBadge><strong className="mini-amount">{money(booking.totalAmount)}</strong></div>)}</div> : <div className="dashboard-empty">Bookings will appear here once created.</div>}
            </div>
          </section>
        </>
      )}
    </>
  );
}
