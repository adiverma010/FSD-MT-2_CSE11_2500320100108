import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../api.js';
import Modal from '../components/Modal.jsx';
import { EmptyState, LoadError, Loading, Notice, StatusBadge } from '../components/Notice.jsx';

const blankBooking = { customerId: '', roomId: '', checkInDate: '', checkOutDate: '', numberOfGuests: '1', totalAmount: '', bookingStatus: 'Confirmed' };
const objectId = (value) => typeof value === 'object' && value !== null ? value._id : value;
const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const currency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value) || 0);

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filterCustomer, setFilterCustomer] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [details, setDetails] = useState(null);
  const [form, setForm] = useState(blankBooking);
  const [notice, setNotice] = useState(null);
  const customerMap = useMemo(() => new Map(customers.map((customer) => [String(customer._id), customer])), [customers]);
  const roomMap = useMemo(() => new Map(rooms.map((room) => [String(room._id), room])), [rooms]);

  const loadBookings = useCallback(async (customerId = filterCustomer, keepNotice = false) => {
    setLoading(true);
    try {
      const response = customerId ? await api.get(`/bookings/customer/${customerId}`) : await api.get('/bookings');
      setBookings(response.data); setLoadFailed(false); if (!keepNotice) setNotice(null);
    } catch (error) { setLoadFailed(true); setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setLoading(false); }
  }, [filterCustomer]);

  const loadResources = useCallback(async () => {
    try {
      const [customerResponse, roomResponse] = await Promise.all([api.get('/customers'), api.get('/rooms')]);
      setCustomers(customerResponse.data); setRooms(roomResponse.data);
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  }, []);

  useEffect(() => { loadResources(); }, [loadResources]);
  useEffect(() => { loadBookings(); }, [loadBookings]);

  const openCreate = () => { setForm({ ...blankBooking, customerId: customers[0]?._id || '', roomId: rooms[0]?._id || '' }); setModal(true); };

  const submitBooking = async (event) => {
    event.preventDefault();
    if (!form.customerId || !form.roomId) return setNotice({ type: 'error', message: 'Select a customer and a room first.' });
    if (!form.checkInDate || !form.checkOutDate || new Date(form.checkOutDate) <= new Date(form.checkInDate)) return setNotice({ type: 'error', message: 'Check-out date must be later than check-in date.' });
    const selectedRoom = roomMap.get(String(form.roomId));
    if (selectedRoom && Number(form.numberOfGuests) > Number(selectedRoom.capacity)) return setNotice({ type: 'error', message: `This room has capacity for ${selectedRoom.capacity} guests.` });
    setSaving(true);
    const payload = { customerId: form.customerId, roomId: form.roomId, checkInDate: form.checkInDate, checkOutDate: form.checkOutDate, numberOfGuests: Number(form.numberOfGuests), totalAmount: Number(form.totalAmount), bookingStatus: 'Confirmed' };
    try {
      await api.post('/bookings', payload);
      setModal(false); setNotice({ type: 'success', message: 'Booking created successfully.' }); await loadBookings(filterCustomer, true); await loadResources();
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setSaving(false); }
  };

  const cancelBooking = async (booking) => {
    if (booking.bookingStatus === 'Cancelled') return;
    if (!window.confirm('Cancel this booking?')) return;
    try { await api.put(`/bookings/${booking._id}/cancel`); setNotice({ type: 'success', message: 'Booking cancelled.' }); await loadBookings(filterCustomer, true); }
    catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  const showDetails = async (booking) => {
    try { const response = await api.get(`/bookings/${booking._id}`); setDetails(response.data); }
    catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  const detailCustomer = details ? customerMap.get(String(objectId(details.customerId))) : null;
  const detailRoom = details ? roomMap.get(String(objectId(details.roomId))) : null;

  return (
    <>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <section className="panel data-panel">
        <div className="panel-heading booking-heading"><div><h2>All bookings <span className="count-pill">{bookings.length}</span></h2><p>Reservations linked to your customers and rooms</p></div><div className="booking-tools"><label className="filter-select"><span>Customer</span><select value={filterCustomer} onChange={(event) => setFilterCustomer(event.target.value)}><option value="">All customers</option>{customers.map((customer) => <option value={customer._id} key={customer._id}>{customer.customerName}</option>)}</select></label><button className="primary-button" onClick={openCreate}><span>＋</span> New booking</button></div></div>
        {loading ? <Loading label="Loading bookings…" /> : loadFailed && bookings.length === 0 ? <LoadError label="bookings" onRetry={() => loadBookings(filterCustomer)} /> : bookings.length === 0 ? <EmptyState title="No bookings found" detail={filterCustomer ? 'This customer has no bookings yet.' : 'Create a booking to see reservations here.'} /> : (
          <div className="table-scroll"><table><thead><tr><th>BOOKING</th><th>CUSTOMER</th><th>ROOM</th><th>STAY DATES</th><th>GUESTS</th><th>AMOUNT</th><th>STATUS</th><th className="action-head">ACTIONS</th></tr></thead><tbody>
            {bookings.map((booking) => {
              const customer = customerMap.get(String(objectId(booking.customerId)));
              const room = roomMap.get(String(objectId(booking.roomId)));
              return <tr key={booking._id}><td><strong className="table-primary">#{String(booking._id).slice(-7).toUpperCase()}</strong><span className="table-secondary">{formatDate(booking.bookingDate)}</span></td><td><strong className="table-primary">{customer?.customerName || 'Customer record'}</strong><span className="table-secondary">{customer?.email || String(objectId(booking.customerId) || '').slice(-8)}</span></td><td><strong className="table-primary">{room ? `Room ${room.roomNumber}` : 'Room record'}</strong><span className="table-secondary">{room?.roomType || String(objectId(booking.roomId) || '').slice(-8)}</span></td><td><strong>{formatDate(booking.checkInDate)}</strong><span className="table-secondary">to {formatDate(booking.checkOutDate)}</span></td><td>{booking.numberOfGuests}</td><td><strong>{currency(booking.totalAmount)}</strong></td><td><StatusBadge>{booking.bookingStatus}</StatusBadge></td><td><div className="row-actions"><button className="action-button" onClick={() => showDetails(booking)}>Details</button><button className="action-button danger-action" disabled={booking.bookingStatus === 'Cancelled'} onClick={() => cancelBooking(booking)}>Cancel</button></div></td></tr>;
            })}
          </tbody></table></div>
        )}
      </section>

      {modal && <Modal title="Create a booking" onClose={() => setModal(false)} wide><form className="form-grid" onSubmit={submitBooking}>
        <label className="field field-full"><span>Customer</span><select required value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })}><option value="">Select a customer</option>{customers.map((customer) => <option value={customer._id} key={customer._id}>{customer.customerName} · {customer.email}</option>)}</select></label>
        <label className="field field-full"><span>Room</span><select required value={form.roomId} onChange={(event) => setForm({ ...form, roomId: event.target.value })}><option value="">Select a room</option>{rooms.map((room) => <option value={room._id} key={room._id}>Room {room.roomNumber} · {room.roomType} · capacity {room.capacity} · {room.status}</option>)}</select></label>
        <label className="field"><span>Check-in</span><input required type="date" value={form.checkInDate} onChange={(event) => setForm({ ...form, checkInDate: event.target.value })} /></label>
        <label className="field"><span>Check-out</span><input required type="date" min={form.checkInDate || undefined} value={form.checkOutDate} onChange={(event) => setForm({ ...form, checkOutDate: event.target.value })} /></label>
        <label className="field"><span>Number of guests</span><input required type="number" min="1" step="1" value={form.numberOfGuests} onChange={(event) => setForm({ ...form, numberOfGuests: event.target.value })} /></label>
        <label className="field"><span>Total amount</span><div className="input-prefix"><span>$</span><input required type="number" step="0.01" value={form.totalAmount} onChange={(event) => setForm({ ...form, totalAmount: event.target.value })} placeholder="0.00" /></div></label>
        <div className="booking-hint field-full">Booking status will be set to <StatusBadge>Confirmed</StatusBadge> when created.</div>
        <div className="modal-actions field-full"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving || !customers.length || !rooms.length}>{saving ? 'Creating…' : 'Create booking'}</button></div>
      </form>{(!customers.length || !rooms.length) && <p className="form-note">Add at least one customer and one room before creating a booking.</p>}</Modal>}

      {details && <Modal title="Booking details" onClose={() => setDetails(null)}><div className="details-card"><div className="details-summary"><div className="details-id">#{String(details._id).slice(-7).toUpperCase()}</div><StatusBadge>{details.bookingStatus}</StatusBadge></div><dl className="details-list"><div><dt>Customer</dt><dd>{detailCustomer?.customerName || String(objectId(details.customerId))}</dd></div><div><dt>Room</dt><dd>{detailRoom ? `Room ${detailRoom.roomNumber} · ${detailRoom.roomType}` : String(objectId(details.roomId))}</dd></div><div><dt>Check-in</dt><dd>{formatDate(details.checkInDate)}</dd></div><div><dt>Check-out</dt><dd>{formatDate(details.checkOutDate)}</dd></div><div><dt>Guests</dt><dd>{details.numberOfGuests}</dd></div><div><dt>Total amount</dt><dd>{currency(details.totalAmount)}</dd></div><div><dt>Booking date</dt><dd>{formatDate(details.bookingDate)}</dd></div></dl></div></Modal>}
    </>
  );
}
