import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServices, getBookingBaseTotal } from '../../utils/bookingServices';
import FormField from '../../components/FormField';

const AdminBookingDetail = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [mechanics, setMechanics] = useState([]);
  const [selectedMechanic, setSelectedMechanic] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      const [bookRes, mechRes] = await Promise.all([
        api.get(`/bookings/${id}`),
        api.get('/users/mechanics'),
      ]);

      setBooking(bookRes.data);
      setMechanics(mechRes.data);
      if (bookRes.data.mechanic) {
        setSelectedMechanic(bookRes.data.mechanic._id);
      }

      if (bookRes.data.status === 'Completed') {
        try {
          const invRes = await api.get('/invoices');
          const matched = invRes.data.find((inv) => inv.booking?._id === id || inv.booking === id);
          if (matched) setInvoice(matched);
        } catch (invErr) {
          console.error('Invoice fetch error:', invErr);
        }
      }
    } catch (err) {
      setError('Failed to fetch booking details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAssignMechanic = async (e) => {
    e.preventDefault();
    if (!selectedMechanic) {
      setError('Please select a mechanic from the list.');
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api.put(`/bookings/${id}/assign`, { mechanicId: selectedMechanic });
      setSuccess('Mechanic assigned successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign mechanic.');
    }
  };

  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    setError('');
    setSuccess('');

    try {
      await api.put(`/bookings/${id}/cancel`);
      setSuccess('Booking cancelled successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading booking details...</div>;
  }

  if (error && !booking) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error}</div>
        <Link to="/admin/bookings" className="btn btn-secondary">
          Back to Bookings
        </Link>
      </div>
    );
  }

  const steps = ['Pending', 'Assigned', 'In Progress', 'Completed'];
  const currentStepIndex = steps.indexOf(booking.status);

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Service Booking</h1>
          <div style={{ fontSize: '13px', color: '#64748b' }}>
            Reference: <strong>#{booking._id.slice(-8).toUpperCase()}</strong> | Scheduled: {new Date(booking.preferredDate).toLocaleDateString()}
          </div>
        </div>
        <div className="btn-group">
          <Link to="/admin/bookings" className="btn btn-secondary btn-sm">
            &larr; All Bookings
          </Link>
          {booking.status === 'Pending' && (
            <button onClick={handleCancelBooking} className="btn btn-danger btn-sm">
              Cancel Booking
            </button>
          )}
          {booking.status === 'Completed' && !invoice && (
            <Link to={`/admin/invoices/new/${booking._id}`} className="btn btn-sm">
              Generate Invoice
            </Link>
          )}
          {invoice && (
            <Link to={`/invoices/${invoice._id}`} className="btn btn-sm">
              View Invoice ({invoice.paymentStatus})
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stepper */}
      {booking.status !== 'Cancelled' ? (
        <div className="card" style={{ padding: '24px 32px', marginBottom: '24px' }}>
          <div className="stepper-container">
            {steps.map((step, idx) => {
              const isCompleted = currentStepIndex > idx;
              const isActive = currentStepIndex === idx;
              return (
                <div key={step} className={`stepper-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                  <div className="stepper-node">
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  <div className="stepper-label">{step}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
          <strong>This service booking was cancelled.</strong>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 700 }}>Service Status:</span>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Customer Details</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a' }}>{booking.customer?.name}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Email: {booking.customer?.email}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Phone: {booking.customer?.phone}</div>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Vehicle Details</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a' }}>
              {booking.vehicle?.registrationNumber}
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.year})
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Fuel: {booking.vehicle?.fuelType} | Type: {booking.vehicle?.type}</div>
          </div>

          <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#1d4ed8', fontWeight: 700 }}>
              Services Booked ({getBookingServices(booking).length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
              {getBookingServices(booking).map((st) => (
                <div key={st._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#1e3a8a', fontWeight: 700 }}>
                  <span>{st.name}</span>
                  <span>₹{st.basePrice}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '13px', color: '#2563eb', fontWeight: 700, marginTop: '6px', borderTop: '1px dashed #93c5fd', paddingTop: '4px' }}>
              Base Total: ₹{getBookingBaseTotal(booking)}
            </div>
          </div>
        </div>

        {booking.notes && (
          <div style={{ marginBottom: '16px', padding: '14px 18px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#334155' }}>Customer Issue Description:</div>
            <div style={{ fontSize: '14px', color: '#475569', marginTop: '2px' }}>{booking.notes}</div>
          </div>
        )}

        {booking.mechanicNote && (
          <div style={{ marginBottom: '16px', padding: '14px 18px', backgroundColor: '#eff6ff', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#1e40af' }}>🔧 Mechanic Diagnostic / Work Notes:</div>
            <div style={{ fontSize: '14px', color: '#1e293b', marginTop: '2px' }}>{booking.mechanicNote}</div>
          </div>
        )}

        {/* Mechanic Assignment Form */}
        {(booking.status === 'Pending' || booking.status === 'Assigned') && (
          <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #bfdbfe', borderRadius: '10px', backgroundColor: '#eff6ff' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: '#1e3a8a' }}>
              {booking.status === 'Pending' ? 'Assign Certified Mechanic' : 'Reassign Mechanic'}
            </h3>
            <form onSubmit={handleAssignMechanic} style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <FormField
                  label="Select Mechanic"
                  name="mechanic"
                  as="select"
                  value={selectedMechanic}
                  onChange={(e) => setSelectedMechanic(e.target.value)}
                  required
                >
                  <option value="">-- Choose a mechanic from team --</option>
                  {mechanics.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.phone})
                    </option>
                  ))}
                </FormField>
              </div>
              <div style={{ marginBottom: '18px' }}>
                <button type="submit" className="btn">
                  {booking.status === 'Pending' ? 'Assign & Mark Assigned' : 'Update Assignment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Status Timeline */}
        <div style={{ marginTop: '28px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: '#0f172a' }}>
            Status Progression History
          </h3>
          <ul className="timeline">
            {booking.statusHistory && booking.statusHistory.length > 0 ? (
              booking.statusHistory.map((item, idx) => (
                <li key={idx} className="timeline-item">
                  <div className="timeline-status">{item.status}</div>
                  <div className="timeline-time">{new Date(item.at).toLocaleString()}</div>
                </li>
              ))
            ) : (
              <li className="timeline-item">
                <div className="timeline-status">{booking.status}</div>
                <div className="timeline-time">{new Date(booking.createdAt).toLocaleString()}</div>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminBookingDetail;
