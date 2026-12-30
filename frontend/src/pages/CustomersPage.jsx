import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';
import Modal from '../components/Modal.jsx';
import { EmptyState, LoadError, Loading, Notice } from '../components/Notice.jsx';

const blankCustomer = { customerName: '', email: '', phone: '', address: '', idProofType: 'Aadhaar' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankCustomer);
  const [notice, setNotice] = useState(null);

  const loadCustomers = useCallback(async (keepNotice = false) => {
    setLoading(true);
    try { const response = await api.get('/customers'); setCustomers(response.data); setLoadFailed(false); if (!keepNotice) setNotice(null); }
    catch (error) { setLoadFailed(true); setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);
  const openCreate = () => { setEditingId(null); setForm(blankCustomer); setModal(true); };

  const openEdit = async (customer) => {
    try {
      const response = await api.get(`/customers/${customer._id}`);
      const record = response.data;
      setEditingId(record._id);
      setForm({ customerName: record.customerName || '', email: record.email || '', phone: record.phone || '', address: record.address || '', idProofType: record.idProofType || 'Aadhaar' });
      setModal(true);
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  const submitCustomer = async (event) => {
    event.preventDefault();
    if (!form.customerName.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim()) return setNotice({ type: 'error', message: 'Complete all customer fields.' });
    setSaving(true);
    const payload = { customerName: form.customerName.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim(), idProofType: form.idProofType };
    try {
      if (editingId) await api.put(`/customers/${editingId}`, payload); else await api.post('/customers', payload);
      setModal(false); setNotice({ type: 'success', message: editingId ? 'Customer details updated.' : 'Customer registered successfully.' }); await loadCustomers(true);
    } catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
    finally { setSaving(false); }
  };

  const removeCustomer = async (customer) => {
    if (!window.confirm(`Delete ${customer.customerName}? This cannot be undone.`)) return;
    try { await api.delete(`/customers/${customer._id}`); setNotice({ type: 'success', message: 'Customer deleted.' }); await loadCustomers(true); }
    catch (error) { setNotice({ type: 'error', message: getErrorMessage(error) }); }
  };

  return (
    <>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <section className="panel data-panel">
        <div className="panel-heading list-heading"><div><h2>All customers <span className="count-pill">{customers.length}</span></h2><p>Guest profiles and contact information</p></div><button className="primary-button" onClick={openCreate}><span>＋</span> Register customer</button></div>
        {loading ? <Loading label="Loading customers…" /> : loadFailed && customers.length === 0 ? <LoadError label="customers" onRetry={loadCustomers} /> : customers.length === 0 ? <EmptyState title="No customers yet" detail="Register a customer to keep their details ready for a booking." /> : (
          <div className="table-scroll"><table><thead><tr><th>CUSTOMER</th><th>EMAIL</th><th>PHONE</th><th>ADDRESS</th><th>ID PROOF</th><th className="action-head">ACTIONS</th></tr></thead><tbody>
            {customers.map((customer) => <tr key={customer._id}><td><div className="person-cell"><div className="person-avatar">{customer.customerName?.trim()?.charAt(0)?.toUpperCase() || '?'}</div><div><strong className="table-primary">{customer.customerName}</strong><span className="table-secondary">Guest</span></div></div></td><td>{customer.email}</td><td>{customer.phone}</td><td className="address-cell">{customer.address}</td><td><span className="proof-tag">{customer.idProofType || '—'}</span></td><td><div className="row-actions"><button className="action-button" onClick={() => openEdit(customer)}>Edit</button><button className="action-button danger-action" onClick={() => removeCustomer(customer)}>Delete</button></div></td></tr>)}
          </tbody></table></div>
        )}
      </section>

      {modal && <Modal title={editingId ? 'Edit customer' : 'Register a customer'} onClose={() => setModal(false)}><form className="form-grid" onSubmit={submitCustomer}>
        <label className="field field-full"><span>Full name</span><input autoFocus required value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} placeholder="Customer name" /></label>
        <label className="field"><span>Email address</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="guest@example.com" /></label>
        <label className="field"><span>Phone number</span><input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Contact number" /></label>
        <label className="field field-full"><span>Address</span><textarea required rows="3" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Street, city and postal code" /></label>
        <label className="field field-full"><span>ID proof type</span><select value={form.idProofType} onChange={(event) => setForm({ ...form, idProofType: event.target.value })}><option>Aadhaar</option><option>Passport</option><option>Driving Licence</option></select></label>
        <div className="modal-actions field-full"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Register customer'}</button></div>
      </form></Modal>}
    </>
  );
}
