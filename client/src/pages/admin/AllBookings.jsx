import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import Table from '../../components/Table';

const AllBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      const url = statusFilter === 'All' ? '/bookings' : `/bookings?status=${statusFilter}`;
      const [bookRes, mechRes] = await Promise.all([
        api.get(url),
        api.get('/users/mechanics'),
      ]);

      setBookings(bookRes.data);
      setMechanics(mechRes.data);
    } catch (err) {
      setError('Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleQuickAssign = async (bookingId, mechanicId) => {
    if (!mechanicId) return;

    setError('');
    setSuccess('');

    try {
      await api.put(`/bookings/${bookingId}/assign`, { mechanicId });
      setSuccess('Mechanic assigned successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign mechanic.');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    setError('');
    setSuccess('');

    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      setSuccess('Booking cancelled successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading all bookings...</div>;
  }

  const statuses = ['All', 'Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'];

  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      b.customer?.name?.toLowerCase().includes(query) ||
      b.customer?.phone?.includes(query) ||
      b.vehicle?.registrationNumber?.toLowerCase().includes(query) ||
      getBookingServicesLabel(b).toLowerCase().includes(query) ||
      b._id?.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Bookings Management</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            Filter booking pipeline, assign technicians, monitor status progression, and issue invoices.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          {/* Status Tabs */}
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

          {/* Search Box */}
          <div style={{ minWidth: '240px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search vehicle, phone, or customer..."
              className="form-control"
              style={{ padding: '7px 12px', fontSize: '13px' }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <Table
          headers={['Booking Date', 'Customer', 'Vehicle', 'Service Requested', 'Status', 'Assign Mechanic', 'Actions']}
          emptyMessage="No bookings found matching filter or search."
        >
          {filteredBookings.map((booking) => (
            <tr key={booking._id}>
              <td>
                <div style={{ fontWeight: 600 }}>{new Date(booking.preferredDate).toLocaleDateString()}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID: #{booking._id.slice(-6).toUpperCase()}</div>
              </td>
              <td>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{booking.customer?.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{booking.customer?.phone}</div>
              </td>
              <td>
                <strong>{booking.vehicle?.registrationNumber}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {booking.vehicle?.make} {booking.vehicle?.model}
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{getBookingServicesLabel(booking)}</div>
                <div style={{ fontSize: '12px', color: '#2563eb' }}>₹{getBookingBaseTotal(booking)}</div>
              </td>
              <td>
                <StatusBadge status={booking.status} />
              </td>
              <td>
                {booking.status === 'Pending' || booking.status === 'Assigned' ? (
                  <select
                    className="form-control"
                    style={{ fontSize: '13px', padding: '6px 10px', maxWidth: '180px' }}
                    value={booking.mechanic?._id || ''}
                    onChange={(e) => handleQuickAssign(booking._id, e.target.value)}
                  >
                    <option value="">-- Assign --</option>
                    {mechanics.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span style={{ fontSize: '13px', color: '#334155', fontWeight: 500 }}>
                    {booking.mechanic ? booking.mechanic.name : '—'}
                  </span>
                )}
              </td>
              <td>
                <div className="btn-group">
                  <Link to={`/admin/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
                    View
                  </Link>
                  {booking.status === 'Completed' && (
                    <Link to={`/admin/invoices/new/${booking._id}`} className="btn btn-sm">
                      Invoice
                    </Link>
                  )}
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

export default AllBookings;
