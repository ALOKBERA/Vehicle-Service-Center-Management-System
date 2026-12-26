import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel } from '../../utils/bookingServices';
import Table from '../../components/Table';

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    try {
      const url = statusFilter === 'All' ? '/bookings' : `/bookings?status=${statusFilter}`;
      const res = await api.get(url);
      setJobs(res.data);
    } catch (err) {
      setError('Failed to fetch assigned jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  if (loading) {
    return <div className="state-message">Loading assigned jobs...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Assigned Service Jobs</h1>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ padding: '12px 16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#475569' }}>Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-control"
            style={{ width: 'auto', padding: '4px 8px' }}
          >
            <option value="All">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="card">
        <Table
          headers={['Service Date', 'Vehicle', 'Customer', 'Service Requested', 'Status', 'Work Note', 'Action']}
          emptyMessage="No assigned jobs found."
        >
          {jobs.map((job) => (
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
                {job.mechanicNote ? (
                  <span style={{ fontSize: '13px', color: '#334155' }}>
                    {job.mechanicNote.length > 35
                      ? `${job.mechanicNote.substring(0, 35)}...`
                      : job.mechanicNote}
                  </span>
                ) : (
                  <span style={{ color: '#94a3b8', fontSize: '13px' }}>None</span>
                )}
              </td>
              <td>
                <Link to={`/mechanic/jobs/${job._id}`} className="btn btn-secondary btn-sm">
                  Open Job
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default MyJobs;
