import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import Table from '../../components/Table';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBookings = async () => {
    try {
      const url = statusFilter === 'All' ? '/bookings' : `/bookings?status=${statusFilter}`;
      const res = await api.get(url);
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api.put(`/bookings/${id}/cancel`);
      setSuccess('Booking has been cancelled.');
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading your bookings...</div>;
  }

  const statuses = ['All', 'Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Service Bookings</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            Monitor technician updates, view live status, or cancel pending bookings.
          </p>
        </div>
        <Link to="/customer/book" className="btn">
          + Book New Service
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Status Filter Tabs */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              style={{
                border: 'none',
                background: statusFilter === st ? '#2563eb' : '#f1f5f9',
                color: statusFilter === st ? '#ffffff' : '#475569',
                fontWeight: 600,
                fontSize: '13px',
                padding: '6px 14px',
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: statusFilter === st ? '0 2px 8px rgba(37,99,235,0.3)' : 'none',
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <Table
          headers={['Booking Date', 'Vehicle', 'Service Type', 'Base Price', 'Status', 'Mechanic', 'Actions']}
          emptyMessage="No bookings found matching this filter."
        >
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td>
                <div style={{ fontWeight: 600 }}>{new Date(booking.preferredDate).toLocaleDateString()}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID: #{booking._id.slice(-6).toUpperCase()}</div>
              </td>
              <td>
                <strong>{booking.vehicle?.registrationNumber}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {booking.vehicle?.make} {booking.vehicle?.model}
                </div>
              </td>
              <td>{getBookingServicesLabel(booking)}</td>
              <td>
                <span style={{ fontWeight: 600, color: '#2563eb' }}>₹{getBookingBaseTotal(booking)}</span>
              </td>
              <td>
                <StatusBadge status={booking.status} />
              </td>
              <td>{booking.mechanic ? <span style={{ fontWeight: 600 }}>{booking.mechanic.name}</span> : <span style={{ color: '#94a3b8' }}>Unassigned</span>}</td>
              <td>
                <div className="btn-group">
                  <Link to={`/customer/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
                    View
                  </Link>
                  {booking.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking._id)}
                      className="btn btn-danger btn-sm"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default MyBookings;
