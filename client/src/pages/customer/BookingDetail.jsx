import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServices, getBookingBaseTotal } from '../../utils/bookingServices';

const CustomerBookingDetail = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState('');

  const fetchBooking = async () => {
    try {
      const res = await api.get(`/bookings/${id}`);
      setBooking(res.data);

      if (res.data.status === 'Completed') {
        try {
          const invRes = await api.get('/invoices');
          const matched = invRes.data.find((inv) => inv.booking?._id === id || inv.booking === id);
          if (matched) setInvoice(matched);
        } catch (invErr) {
          console.error('Invoice fetch error:', invErr);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch booking details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.put(`/bookings/${id}/cancel`);
      setCancelSuccess('Booking was successfully cancelled.');
      fetchBooking();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading booking details...</div>;
  }

  if (error || !booking) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error || 'Booking not found.'}</div>
        <Link to="/customer/bookings" className="btn btn-secondary">
          Back to Bookings
        </Link>
      </div>
    );
  }

  // Stepper calculations
  const steps = ['Pending', 'Assigned', 'In Progress', 'Completed'];
  const currentStepIndex = steps.indexOf(booking.status);

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Booking Tracking</h1>
          <div style={{ fontSize: '13px', color: '#64748b' }}>
            Reference: <strong>#{booking._id.slice(-8).toUpperCase()}</strong> | Booked on: {new Date(booking.createdAt).toLocaleDateString()}
          </div>
        </div>
        <div className="btn-group">
          <Link to="/customer/bookings" className="btn btn-secondary btn-sm">
            &larr; Back to My Bookings
          </Link>
          {booking.status === 'Pending' && (
            <button onClick={handleCancel} className="btn btn-danger btn-sm">
              Cancel Booking
            </button>
          )}
          {invoice && (
            <Link to={`/invoices/${invoice._id}`} className="btn btn-sm">
              View Official Invoice
            </Link>
          )}
        </div>
      </div>

      {cancelSuccess && <div className="alert alert-success">{cancelSuccess}</div>}

      {/* Visual Stepper */}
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
          <strong>This service booking was cancelled.</strong> No further workshop operations are active.
        </div>
      )}

      {/* Main Details Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <span>Service Overview:</span>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Vehicle Details</div>
            <div style={{ fontWeight: 800, fontSize: '17px', color: '#0f172a', marginTop: '2px' }}>
              {booking.vehicle?.registrationNumber}
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.type})
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Fuel: {booking.vehicle?.fuelType}</div>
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

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Assigned Mechanic</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', marginTop: '2px' }}>
              {booking.mechanic ? booking.mechanic.name : <span style={{ color: '#94a3b8' }}>Assigning soon...</span>}
            </div>
            {booking.mechanic && (
              <div style={{ fontSize: '13px', color: '#475569' }}>Direct Phone: {booking.mechanic.phone}</div>
            )}
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Scheduled for: {new Date(booking.preferredDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        {booking.notes && (
          <div style={{ marginBottom: '16px', padding: '14px 18px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#334155', marginBottom: '4px' }}>Customer Notes:</div>
            <div style={{ fontSize: '14px', color: '#475569' }}>{booking.notes}</div>
          </div>
        )}

        {booking.mechanicNote && (
          <div style={{ marginBottom: '20px', padding: '14px 18px', backgroundColor: '#eff6ff', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#1e40af', marginBottom: '4px' }}>🔧 Mechanic Diagnostic / Work Log:</div>
            <div style={{ fontSize: '14px', color: '#1e293b' }}>{booking.mechanicNote}</div>
          </div>
        )}

        {/* Status Timeline */}
        <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', color: '#0f172a' }}>
            Detailed Status Timeline
          </h3>
          <ul className="timeline">
            {booking.statusHistory && booking.statusHistory.length > 0 ? (
              booking.statusHistory.map((item, idx) => (
                <li key={idx} className="timeline-item">
                  <div className="timeline-status">{item.status}</div>
                  <div className="timeline-time">
                    {new Date(item.at).toLocaleString()}
                  </div>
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

export default CustomerBookingDetail;
