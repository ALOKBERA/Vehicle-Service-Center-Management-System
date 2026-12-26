import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel } from '../../utils/bookingServices';
import Table from '../../components/Table';

const MyInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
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

    fetchInvoices();
  }, []);

  if (loading) {
    return <div className="state-message">Loading invoices...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Invoices & Receipts</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            View completed service bills, download tax receipts, and check payment status.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card">
        <Table
          headers={['Invoice #', 'Date', 'Vehicle', 'Service', 'Total Amount', 'Status', 'Action']}
          emptyMessage="No invoices generated yet."
        >
          {invoices.map((inv) => (
            <tr key={inv._id}>
              <td>
                <span style={{ fontWeight: 800, color: '#2563eb' }}>#{inv._id.slice(-8).toUpperCase()}</span>
              </td>
              <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
              <td>
                <strong>{inv.booking?.vehicle?.registrationNumber}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {inv.booking?.vehicle?.make} {inv.booking?.vehicle?.model}
                </div>
              </td>
              <td>{getBookingServicesLabel(inv.booking)}</td>
              <td>
                <span style={{ fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>
                  ₹{inv.total.toFixed(2)}
                </span>
              </td>
              <td>
                <StatusBadge status={inv.paymentStatus} />
              </td>
              <td>
                <Link to={`/invoices/${inv._id}`} className="btn btn-secondary btn-sm">
                  View & Print PDF
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default MyInvoices;
