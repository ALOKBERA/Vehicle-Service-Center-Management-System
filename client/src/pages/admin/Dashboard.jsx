import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import Table from '../../components/Table';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [bookRes, mechRes, invRes] = await Promise.all([
          api.get('/bookings'),
          api.get('/users/mechanics'),
          api.get('/invoices'),
        ]);

        setBookings(bookRes.data);
        setMechanics(mechRes.data);
        setInvoices(invRes.data);
      } catch (err) {
        console.error('Failed to fetch admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="state-message">Loading admin dashboard...</div>;
  }

  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const inProgressBookings = bookings.filter((b) => ['Assigned', 'In Progress'].includes(b.status));
  const unpaidInvoices = invoices.filter((i) => i.paymentStatus === 'Unpaid');

  return (
    <div>
      {/* Hero Banner */}
      <div className="hero-banner">
        <img
          src="/images/hero-banner.jpg"
          alt="Workshop Control"
          className="hero-banner-bg"
        />
        <div className="hero-banner-overlay">
          <div>
            <h1 className="hero-banner-title">Service Center Control Center</h1>
            <p className="hero-banner-subtitle">
              Dispatch certified mechanics, oversee live servicing bays, and finalize customer invoices.
            </p>
          </div>
          <div className="btn-group">
            <Link to="/admin/bookings" className="btn" style={{ padding: '11px 20px', fontSize: '15px' }}>
              Manage All Bookings
            </Link>
            <Link to="/admin/mechanics" className="btn btn-secondary" style={{ padding: '11px 18px' }}>
              + Add Mechanic
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb', color: '#f59e0b' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Pending Bookings</span>
            <span className="stat-value" style={{ color: '#d97706' }}>
              {pendingBookings.length}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Active Bay Jobs</span>
            <span className="stat-value" style={{ color: '#2563eb' }}>{inProgressBookings.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Active Mechanics</span>
            <span className="stat-value" style={{ color: '#16a34a' }}>{mechanics.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2', color: '#ef4444' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Unpaid Invoices</span>
            <span className="stat-value" style={{ color: '#dc2626' }}>
              {unpaidInvoices.length}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Bookings Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#2563eb' }}>
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Recent Booking Queue
          </div>
          <Link to="/admin/bookings" className="btn btn-secondary btn-sm">
            View All Bookings &rarr;
          </Link>
        </div>

        <Table
          headers={['Booking Date', 'Customer', 'Vehicle', 'Service', 'Status', 'Mechanic', 'Action']}
          emptyMessage="No bookings available."
        >
          {bookings.slice(0, 5).map((booking) => (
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
                {booking.mechanic ? (
                  <span style={{ fontWeight: 600, color: '#334155' }}>{booking.mechanic.name}</span>
                ) : (
                  <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '13px' }}>Unassigned</span>
                )}
              </td>
              <td>
                <Link to={`/admin/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
                  Manage &rarr;
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default AdminDashboard;
