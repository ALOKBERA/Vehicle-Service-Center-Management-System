import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import Table from '../../components/Table';

const AdminInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [payingId, setPayingId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) {
      setError('Failed to fetch invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleMarkPaid = async (id) => {
    setError('');
    setSuccess('');

    try {
      await api.put(`/invoices/${id}/pay`, { paymentMethod });
      setSuccess('Invoice marked as Paid.');
      setPayingId(null);
      fetchInvoices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark invoice as Paid.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading invoices...</div>;
  }

  const totalRevenue = invoices
    .filter((inv) => inv.paymentStatus === 'Paid')
    .reduce((sum, inv) => sum + inv.total, 0);

  const pendingRevenue = invoices
    .filter((inv) => inv.paymentStatus === 'Unpaid')
    .reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing & Invoice Management</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            Review tax invoices, process customer payments, and print GST receipts.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Revenue Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Collected Revenue</span>
            <span className="stat-value" style={{ color: '#059669' }}>
              ₹{totalRevenue.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2', color: '#ef4444' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Pending Collection</span>
            <span className="stat-value" style={{ color: '#dc2626' }}>
              ₹{pendingRevenue.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <Table
          headers={['Invoice #', 'Date', 'Customer', 'Vehicle', 'Total Amount', 'Payment Status', 'Actions']}
          emptyMessage="No invoices generated yet."
        >
          {invoices.map((inv) => (
            <tr key={inv._id}>
              <td>
                <span style={{ fontWeight: 800, color: '#2563eb' }}>#{inv._id.slice(-8).toUpperCase()}</span>
              </td>
              <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
              <td>
                <div style={{ fontWeight: 700 }}>{inv.customer?.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{inv.customer?.phone}</div>
              </td>
              <td>
                <strong>{inv.booking?.vehicle?.registrationNumber}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {inv.booking?.vehicle?.make} {inv.booking?.vehicle?.model}
                </div>
              </td>
              <td>
                <span style={{ fontWeight: 800, fontSize: '15px' }}>
                  ₹{inv.total.toFixed(2)}
                </span>
              </td>
              <td>
                <StatusBadge status={inv.paymentStatus} />
                {inv.paymentMethod && (
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', fontWeight: 500 }}>
                    Method: {inv.paymentMethod}
                  </div>
                )}
              </td>
              <td>
                <div className="btn-group">
                  <Link to={`/invoices/${inv._id}`} className="btn btn-secondary btn-sm">
                    View & Print
                  </Link>

                  {inv.paymentStatus === 'Unpaid' && (
                    <>
                      {payingId === inv._id ? (
                        <div style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
                          <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="form-control"
                            style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
                          >
                            <option value="UPI">UPI</option>
                            <option value="Cash">Cash</option>
                            <option value="Card">Card</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(inv._id)}
                            className="btn btn-success btn-sm"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setPayingId(null)}
                            className="btn btn-secondary btn-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPayingId(inv._id)}
                          className="btn btn-sm"
                        >
                          Mark Paid
                        </button>
                      )}
                    </>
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

export default AdminInvoices;
