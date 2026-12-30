import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';
import Modal from '../components/Modal.jsx';
import { EmptyState, LoadError, Loading, Notice, StatusBadge } from '../components/Notice.jsx';

const blankRoom = { roomNumber: '', roomType: 'Single', pricePerNight: '', capacity: '', amenities: '', status: 'Available' };
const currency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(value) || 0);

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankRoom);
  const [notice, setNotice] = useState(null);

  const loadRooms = useCallback(async (keepNotice = false) => {
    setLoading(true);
    try { const response = await api.get('/rooms'); setRooms(response.data); setLoadFailed(false); if (!keepNotice) setNotice(null); }
    catch (error) { setLoadFailed(true); setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadRooms(); }, [loadRooms]);

  const openCreate = () => { setEditingId(null); setForm(blankRoom); setModal(true); };
  const openEdit = async (room) => {
    try {
      const response = await api.get(`/rooms/${room._id}`);
      const record = response.data;
      setEditingId(record._id);
      setForm({ roomNumber: record.roomNumber || '', roomType: record.roomType || 'Single', pricePerNight: record.pricePerNight ?? '', capacity: record.capacity ?? '', amenities: (record.amenities || []).join(', '), status: record.status || 'Available' });
      setModal(true);
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  const submitRoom = async (event) => {
    event.preventDefault();
    if (!form.roomNumber.trim()) return setNotice({ type: 'error', message: 'Enter a room number.' });
    if (Number(form.pricePerNight) <= 0 || Number(form.capacity) <= 0) return setNotice({ type: 'error', message: 'Price and capacity must be greater than zero.' });
    setSaving(true);
    const payload = { roomNumber: form.roomNumber.trim(), roomType: form.roomType, pricePerNight: Number(form.pricePerNight), capacity: Number(form.capacity), amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean), status: form.status };
    try {
      if (editingId) await api.put(`/rooms/${editingId}`, payload); else await api.post('/rooms', payload);
      setModal(false); setNotice({ type: 'success', message: editingId ? 'Room updated successfully.' : 'Room added successfully.' }); await loadRooms(true);
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setSaving(false); }
  };

  const removeRoom = async (room) => {
    if (!window.confirm(`Delete room ${room.roomNumber}? This cannot be undone.`)) return;
    try { await api.delete(`/rooms/${room._id}`); setNotice({ type: 'success', message: 'Room deleted.' }); await loadRooms(true); }
    catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  return (
    <>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <section className="panel data-panel">
        <div className="panel-heading list-heading"><div><h2>All rooms <span className="count-pill">{rooms.length}</span></h2><p>Room inventory and availability</p></div><button className="primary-button" onClick={openCreate}><span>＋</span> Add room</button></div>
        {loading ? <Loading label="Loading rooms…" /> : loadFailed && rooms.length === 0 ? <LoadError label="rooms" onRetry={loadRooms} /> : rooms.length === 0 ? <EmptyState title="No rooms yet" detail="Add your first room to start managing your inventory." /> : (
          <div className="table-scroll"><table><thead><tr><th>ROOM</th><th>TYPE</th><th>PRICE / NIGHT</th><th>CAPACITY</th><th>AMENITIES</th><th>STATUS</th><th className="action-head">ACTIONS</th></tr></thead><tbody>
            {rooms.map((room) => <tr key={room._id}><td><strong className="table-primary">Room {room.roomNumber}</strong><span className="table-secondary">ID {String(room._id).slice(-6)}</span></td><td>{room.roomType || '—'}</td><td><strong>{currency(room.pricePerNight)}</strong></td><td>{room.capacity} guests</td><td><div className="amenity-list">{(room.amenities || []).slice(0, 3).map((item) => <span className="amenity-chip" key={item}>{item}</span>)}{!room.amenities?.length && <span className="muted">—</span>}{room.amenities?.length > 3 && <span className="muted">+{room.amenities.length - 3}</span>}</div></td><td><StatusBadge>{room.status}</StatusBadge></td><td><div className="row-actions"><button className="action-button" onClick={() => openEdit(room)}>Edit</button><button className="action-button danger-action" onClick={() => removeRoom(room)}>Delete</button></div></td></tr>)}
          </tbody></table></div>
        )}
      </section>

      {modal && <Modal title={editingId ? 'Edit room' : 'Add a room'} onClose={() => setModal(false)}><form className="form-grid" onSubmit={submitRoom}>
        <label className="field"><span>Room number</span><input autoFocus required maxLength="30" value={form.roomNumber} onChange={(event) => setForm({ ...form, roomNumber: event.target.value })} placeholder="e.g. 204" /></label>
        <label className="field"><span>Room type</span><select value={form.roomType} onChange={(event) => setForm({ ...form, roomType: event.target.value })}><option>Single</option><option>Double</option><option>Deluxe</option></select></label>
        <label className="field"><span>Price per night</span><div className="input-prefix"><span>$</span><input required type="number" min="0.01" step="0.01" value={form.pricePerNight} onChange={(event) => setForm({ ...form, pricePerNight: event.target.value })} placeholder="0.00" /></div></label>
        <label className="field"><span>Capacity</span><input required type="number" min="1" step="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} placeholder="Number of guests" /></label>
        <label className="field field-full"><span>Amenities <small>Separate each amenity with a comma</small></span><input value={form.amenities} onChange={(event) => setForm({ ...form, amenities: event.target.value })} placeholder="Wi-Fi, TV, Balcony" /></label>
        <label className="field field-full"><span>Status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Available</option><option>Maintenance</option></select></label>
        <div className="modal-actions field-full"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add room'}</button></div>
      </form></Modal>}
    </>
  );
}
