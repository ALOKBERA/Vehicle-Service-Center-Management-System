import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import Table from '../../components/Table';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, bookRes] = await Promise.all([
          api.get('/vehicles'),
          api.get('/bookings'),
        ]);
        setVehicles(vehRes.data);
        setBookings(bookRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="state-message">Loading dashboard...</div>;
  }

  const activeBookings = bookings.filter((b) =>
    ['Pending', 'Assigned', 'In Progress'].includes(b.status)
  );

  const completedBookings = bookings.filter((b) => b.status === 'Completed');

  return (
    <div>
      {/* Hero Banner */}
      <div className="hero-banner">
        <img
          src="/images/hero-banner.jpg"
          alt="Workshop Hero"
          className="hero-banner-bg"
        />
        <div className="hero-banner-overlay">
          <div>
            <h1 className="hero-banner-title">Welcome back, {user?.name.split(' ')[0]}!</h1>
            <p className="hero-banner-subtitle">
              Manage your registered vehicles, book new certified services, and track mechanic progress in real-time.
            </p>
          </div>
          <div className="btn-group">
            <Link to="/customer/book" className="btn" style={{ padding: '11px 20px', fontSize: '15px' }}>
              + Book a Service
            </Link>
            <Link to="/customer/vehicles/new" className="btn btn-secondary" style={{ padding: '11px 18px' }}>
              + Add Vehicle
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Registered Vehicles</span>
            <span className="stat-value">{vehicles.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb', color: '#f59e0b' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Active Bookings</span>
            <span className="stat-value" style={{ color: '#d97706' }}>{activeBookings.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Completed Services</span>
            <span className="stat-value" style={{ color: '#059669' }}>{completedBookings.length}</span>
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
            Recent Service Bookings
          </div>
          <Link to="/customer/bookings" className="btn btn-secondary btn-sm">
            View All Bookings &rarr;
          </Link>
        </div>

        <Table
          headers={['Booking Date', 'Vehicle', 'Service Type', 'Status', 'Mechanic', 'Action']}
          emptyMessage="No bookings created yet. Click '+ Book a Service' above to schedule your first service."
        >
          {bookings.slice(0, 5).map((booking) => (
            <tr key={booking._id}>
              <td>
                <div style={{ fontWeight: 600 }}>{new Date(booking.preferredDate).toLocaleDateString()}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID: #{booking._id.slice(-6).toUpperCase()}</div>
              </td>
              <td>
                <strong>{booking.vehicle?.registrationNumber}</strong>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.type})
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 600, color: '#334155' }}>{getBookingServicesLabel(booking)}</div>
                <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600 }}>₹{getBookingBaseTotal(booking)}</div>
              </td>
              <td>
                <StatusBadge status={booking.status} />
              </td>
              <td>
                {booking.mechanic ? (
                  <span style={{ fontWeight: 500 }}>{booking.mechanic.name}</span>
                ) : (
                  <span style={{ color: '#94a3b8' }}>Pending Assignment</span>
                )}
              </td>
              <td>
                <Link to={`/customer/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
                  View Timeline
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default CustomerDashboard;
