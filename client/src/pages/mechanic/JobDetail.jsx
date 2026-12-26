import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServices } from '../../utils/bookingServices';
import FormField from '../../components/FormField';

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [mechanicNote, setMechanicNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchJob = async () => {
    try {
      const res = await api.get(`/bookings/${id}`);
      setJob(res.data);
      setMechanicNote(res.data.mechanicNote || '');
    } catch (err) {
      setError('Failed to fetch job details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  const handleUpdateStatus = async (nextStatus) => {
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.put(`/bookings/${id}/status`, {
        status: nextStatus,
        mechanicNote,
      });
      setSuccess(`Job status updated to "${nextStatus}".`);
      fetchJob();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveNoteOnly = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.put(`/bookings/${id}/status`, {
        status: job.status === 'Assigned' ? 'In Progress' : job.status,
        mechanicNote,
      });
      setSuccess('Work note saved successfully.');
      fetchJob();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save note.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="state-message">Loading job details...</div>;
  }

  if (error && !job) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error}</div>
        <Link to="/mechanic/jobs" className="btn btn-secondary">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  // Stepper calculations
  const steps = ['Assigned', 'In Progress', 'Completed'];
  const currentStepIndex = steps.indexOf(job.status);

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Technician Service Workstation</h1>
          <div style={{ fontSize: '13px', color: '#64748b' }}>
            Job ID: <strong>#{job._id.slice(-8).toUpperCase()}</strong> | Scheduled: {new Date(job.preferredDate).toLocaleDateString()}
          </div>
        </div>
        <Link to="/mechanic/jobs" className="btn btn-secondary btn-sm">
          &larr; Back to My Jobs
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stepper */}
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

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 700 }}>Current Phase:</span>
            <StatusBadge status={job.status} />
          </div>

          <div className="btn-group">
            {job.status === 'Assigned' && (
              <button
                type="button"
                onClick={() => handleUpdateStatus('In Progress')}
                className="btn btn-sm"
                disabled={submitting}
              >
                &rarr; Start Work (Move to In Progress)
              </button>
            )}

            {job.status === 'In Progress' && (
              <button
                type="button"
                onClick={() => handleUpdateStatus('Completed')}
                className="btn btn-success btn-sm"
                disabled={submitting}
              >
                &#10003; Mark Job Completed
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Vehicle Details</div>
            <div style={{ fontWeight: 800, fontSize: '17px', color: '#0f172a', marginTop: '2px' }}>
              {job.vehicle?.registrationNumber}
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>
              {job.vehicle?.make} {job.vehicle?.model} ({job.vehicle?.type})
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Fuel: {job.vehicle?.fuelType}</div>
          </div>

          <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#1d4ed8', fontWeight: 700 }}>
              Services Requested ({getBookingServices(job).length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
              {getBookingServices(job).map((st) => (
                <div key={st._id} style={{ fontWeight: 700, fontSize: '15px', color: '#1e3a8a' }}>
                  • {st.name}
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 700 }}>Customer Contact</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', marginTop: '2px' }}>{job.customer?.name}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Phone: {job.customer?.phone}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Email: {job.customer?.email}
            </div>
          </div>
        </div>

        {job.notes && (
          <div style={{ marginBottom: '20px', padding: '14px 18px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#334155', marginBottom: '2px' }}>Customer Reported Issue / Requests:</div>
            <div style={{ fontSize: '14px', color: '#475569' }}>{job.notes}</div>
          </div>
        )}

        {/* Work Notes Form */}
        <div style={{ marginTop: '16px', padding: '18px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '10px', color: '#0f172a' }}>
            🔧 Mechanic Diagnostic & Work Log
          </h3>
          <form onSubmit={handleSaveNoteOnly}>
            <FormField
              name="mechanicNote"
              as="textarea"
              rows={3}
              value={mechanicNote}
              onChange={(e) => setMechanicNote(e.target.value)}
              placeholder="Record repairs conducted, replaced parts (e.g. spark plugs, brake fluid, filters), diagnostic findings, and test results..."
              disabled={job.status === 'Completed'}
            />

            {job.status !== 'Completed' && (
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="submit" className="btn btn-secondary btn-sm" disabled={submitting}>
                  Save Notes
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Timeline */}
        <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: '#0f172a' }}>
            Progression Timeline
          </h3>
          <ul className="timeline">
            {job.statusHistory && job.statusHistory.length > 0 ? (
              job.statusHistory.map((item, idx) => (
                <li key={idx} className="timeline-item">
                  <div className="timeline-status">{item.status}</div>
                  <div className="timeline-time">{new Date(item.at).toLocaleString()}</div>
                </li>
              ))
            ) : (
              <li className="timeline-item">
                <div className="timeline-status">{job.status}</div>
                <div className="timeline-time">{new Date(job.createdAt).toLocaleString()}</div>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
