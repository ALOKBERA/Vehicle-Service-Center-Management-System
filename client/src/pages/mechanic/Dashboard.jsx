import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel } from '../../utils/bookingServices';
import Table from '../../components/Table';

const MechanicDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/bookings');
        setJobs(res.data);
      } catch (err) {
        console.error('Failed to fetch mechanic jobs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  if (loading) {
    return <div className="state-message">Loading mechanic dashboard...</div>;
  }

  const assignedJobs = jobs.filter((j) => j.status === 'Assigned');
  const inProgressJobs = jobs.filter((j) => j.status === 'In Progress');
  const completedJobs = jobs.filter((j) => j.status === 'Completed');

  return (
    <div>
      {/* Hero Banner */}
      <div className="hero-banner">
        <img
          src="/images/hero-banner.jpg"
          alt="Mechanic Bay"
          className="hero-banner-bg"
        />
        <div className="hero-banner-overlay">
          <div>
            <h1 className="hero-banner-title">Technician Bay: {user?.name}</h1>
            <p className="hero-banner-subtitle">
              Inspect assigned vehicles, record diagnostic findings, update job progress, and mark tasks completed.
            </p>
          </div>
          <Link to="/mechanic/jobs" className="btn" style={{ padding: '11px 20px', fontSize: '15px' }}>
            View Assigned Queue
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Newly Assigned</span>
            <span className="stat-value" style={{ color: '#2563eb' }}>
              {assignedJobs.length}
            </span>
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
            <span className="stat-label">In Progress (Active)</span>
            <span className="stat-value" style={{ color: '#d97706' }}>
              {inProgressJobs.length}
            </span>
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
            <span className="stat-label">Completed Jobs</span>
            <span className="stat-value" style={{ color: '#059669' }}>
              {completedJobs.length}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#2563eb' }}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            Active & Pending Service Tasks
          </div>
          <Link to="/mechanic/jobs" className="btn btn-secondary btn-sm">
            View All Jobs &rarr;
          </Link>
        </div>

        <Table
          headers={['Service Date', 'Vehicle', 'Customer', 'Service Requested', 'Status', 'Action']}
          emptyMessage="No assigned jobs found."
        >
          {jobs
            .filter((j) => ['Assigned', 'In Progress'].includes(j.status))
            .slice(0, 5)
            .map((job) => (
              <tr key={job._id}>
                <td>{new Date(job.preferredDate).toLocaleDateString()}</td>
                <td>
                  <strong>{job.vehicle?.registrationNumber}</strong>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {job.vehicle?.make} {job.vehicle?.model} ({job.vehicle?.type})
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{job.customer?.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{job.customer?.phone}</div>
                </td>
                <td>{getBookingServicesLabel(job)}</td>
                <td>
                  <StatusBadge status={job.status} />
                </td>
                <td>
                  <Link to={`/mechanic/jobs/${job._id}`} className="btn btn-secondary btn-sm">
                    Open Job &rarr;
                  </Link>
                </td>
              </tr>
            ))}
        </Table>
      </div>
    </div>
  );
};

export default MechanicDashboard;
