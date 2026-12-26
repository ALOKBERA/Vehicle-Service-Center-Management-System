import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { getBookingServices, getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import FormField from '../../components/FormField';

const InvoiceForm = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [extraItems, setExtraItems] = useState([]);
  const [newItem, setNewItem] = useState({ description: '', amount: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await api.get(`/bookings/${bookingId}`);
        if (res.data.status !== 'Completed') {
          setError('Invoices can only be created for Completed bookings.');
        }
        setBooking(res.data);
      } catch (err) {
        setError('Failed to fetch booking details.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  const handleAddExtraItem = (e) => {
    e.preventDefault();
    if (!newItem.description.trim() || !newItem.amount || isNaN(newItem.amount) || Number(newItem.amount) <= 0) {
      return;
    }

    setExtraItems([...extraItems, { description: newItem.description.trim(), amount: Number(newItem.amount) }]);
    setNewItem({ description: '', amount: '' });
  };

  const handleRemoveExtraItem = (index) => {
    setExtraItems(extraItems.filter((_, idx) => idx !== index));
  };

  if (loading) {
    return <div className="state-message">Loading booking details...</div>;
  }

  if (error || !booking) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error || 'Booking not found.'}</div>
        <Link to="/admin/bookings" className="btn btn-secondary">
          Back to Bookings
        </Link>
      </div>
    );
  }

  const selectedServices = getBookingServices(booking);
  const baseServicePrice = getBookingBaseTotal(booking);
  const extraItemsTotal = extraItems.reduce((sum, item) => sum + item.amount, 0);
  const subtotal = baseServicePrice + extraItemsTotal;
  const taxAmount = Math.round((subtotal * 0.18) * 100) / 100;
  const total = Math.round((subtotal + taxAmount) * 100) / 100;

  const handleSubmitInvoice = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await api.post('/invoices', {
        bookingId: booking._id,
        extraItems,
      });
      navigate(`/invoices/${res.data.invoice._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create invoice.');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">Generate Service Invoice</h1>
        <Link to={`/admin/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
          &larr; Back to Booking
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
          <div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Customer</div>
            <div style={{ fontWeight: 600 }}>{booking.customer?.name}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>{booking.customer?.phone}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Vehicle</div>
            <div style={{ fontWeight: 600 }}>{booking.vehicle?.registrationNumber}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {booking.vehicle?.make} {booking.vehicle?.model}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Completed Services</div>
            <div style={{ fontWeight: 600 }}>{getBookingServicesLabel(booking)}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Base Total: ₹{baseServicePrice}</div>
          </div>
        </div>

        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px' }}>Invoice Line Items</h3>

        <div className="table-responsive" style={{ marginBottom: '16px' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Description</th>
                <th style={{ width: '150px', textAlign: 'right' }}>Amount (₹)</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {selectedServices.map((st) => (
                <tr key={st._id}>
                  <td>
                    <strong>{st.name}</strong> (Base Service Charge)
                  </td>
                  <td style={{ textAlign: 'right' }}>₹{Number(st.basePrice).toFixed(2)}</td>
                  <td style={{ textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>Included</td>
                </tr>
              ))}
              {extraItems.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.description}</td>
                  <td style={{ textAlign: 'right' }}>₹{item.amount.toFixed(2)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleRemoveExtraItem(idx)}
                      className="btn btn-danger btn-sm"
                      style={{ padding: '2px 6px', fontSize: '12px' }}
                    >
                      &times;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add extra line item */}
        <div style={{ padding: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', marginBottom: '20px' }}>
          <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '8px', color: '#334155' }}>
            Add Additional Parts / Labor Charge
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: 2, minWidth: '220px' }}>
              <input
                type="text"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                placeholder="e.g. Brake pads OEM set, Oil Filter, Coolant"
                className="form-control"
              />
            </div>
            <div style={{ flex: 1, minWidth: '120px' }}>
              <input
                type="number"
                min="0"
                step="0.01"
                value={newItem.amount}
                onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
                placeholder="Amount (₹)"
                className="form-control"
              />
            </div>
            <button type="button" onClick={handleAddExtraItem} className="btn btn-secondary">
              + Add Item
            </button>
          </div>
        </div>

        {/* Calculation Summary */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
          <table className="summary-table">
            <tbody>
              <tr>
                <td>Subtotal:</td>
                <td style={{ textAlign: 'right' }}>₹{subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td>GST (18%):</td>
                <td style={{ textAlign: 'right' }}>₹{taxAmount.toFixed(2)}</td>
              </tr>
              <tr className="total-row">
                <td>Total Payable:</td>
                <td style={{ textAlign: 'right' }}>₹{total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="btn-group" style={{ justifyContent: 'flex-end' }}>
          <Link to={`/admin/bookings/${booking._id}`} className="btn btn-secondary">
            Cancel
          </Link>
          <button onClick={handleSubmitInvoice} className="btn" disabled={submitting}>
            {submitting ? 'Generating Invoice...' : 'Generate Invoice'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;
