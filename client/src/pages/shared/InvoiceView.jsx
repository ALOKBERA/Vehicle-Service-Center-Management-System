import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel } from '../../utils/bookingServices';

const InvoiceView = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/invoices/${id}`);
        setInvoice(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load invoice.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  if (loading) {
    return <div className="state-message">Loading invoice details...</div>;
  }

  if (error || !invoice) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error || 'Invoice not found.'}</div>
        <Link to={user?.role === 'admin' ? '/admin/invoices' : '/customer/invoices'} className="btn btn-secondary">
          Back to Invoices
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const backPath = user?.role === 'admin' ? '/admin/invoices' : '/customer/invoices';

  return (
    <div>
      <div className="print-actions">
        <Link to={backPath} className="btn btn-secondary btn-sm">
          &larr; Back to Invoices
        </Link>
        <button onClick={handlePrint} className="btn btn-sm">
          🖨️ Print / Save as PDF
        </button>
      </div>

      <div className="invoice-container">
        <div className="invoice-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                  <circle cx="7" cy="17" r="2" />
                  <path d="M9 17h6" />
                  <circle cx="17" cy="17" r="2" />
                </svg>
              </div>
              <h1 className="invoice-center-title">VSCMS Automotive Care</h1>
            </div>
            <p style={{ color: '#64748b', fontSize: '13px' }}>123 Auto Tech Avenue, Industrial Bay 4, City - 400001</p>
            <p style={{ color: '#64748b', fontSize: '13px' }}>Support: +91 98765 43210 | GSTIN: 27AABCV1234F1Z5</p>
          </div>
          <div className="invoice-meta">
            <div>
              <strong>INVOICE NO:</strong> <span style={{ color: '#2563eb' }}>#{invoice._id.slice(-8).toUpperCase()}</span>
            </div>
            <div>
              <strong>Date:</strong> {new Date(invoice.createdAt).toLocaleDateString()}
            </div>
            <div style={{ marginTop: '6px' }}>
              <StatusBadge status={invoice.paymentStatus} />
            </div>
            {invoice.paymentMethod && (
              <div style={{ marginTop: '4px', fontSize: '12px', color: '#475569' }}>
                Paid via <strong>{invoice.paymentMethod}</strong>
              </div>
            )}
          </div>
        </div>

        <div className="invoice-details-grid">
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div className="invoice-section-title">Customer Bill-To</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a' }}>{invoice.customer?.name}</div>
            <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>Email: {invoice.customer?.email}</div>
            <div style={{ fontSize: '13px', color: '#475569' }}>Contact: {invoice.customer?.phone}</div>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div className="invoice-section-title">Vehicle & Service Profile</div>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a' }}>
              {invoice.booking?.vehicle?.registrationNumber}
            </div>
            <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
              {invoice.booking?.vehicle?.make} {invoice.booking?.vehicle?.model} ({invoice.booking?.vehicle?.type})
            </div>
            <div style={{ fontSize: '13px', color: '#2563eb', fontWeight: 600 }}>
              Packages: {getBookingServicesLabel(invoice.booking)}
            </div>
          </div>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>Description / Part / Labor</th>
              <th style={{ width: '160px', textAlign: 'right' }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={idx}>
                <td style={{ color: '#64748b' }}>{idx + 1}</td>
                <td style={{ fontWeight: 500 }}>{item.description}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{Number(item.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-summary">
          <table className="summary-table">
            <tbody>
              <tr>
                <td style={{ color: '#64748b' }}>Subtotal:</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{invoice.subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748b' }}>GST ({invoice.taxPercent}%):</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{invoice.taxAmount.toFixed(2)}</td>
              </tr>
              <tr className="total-row">
                <td>Total Net Payable:</td>
                <td style={{ textAlign: 'right', color: '#2563eb' }}>₹{invoice.total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>
          Thank you for trusting VSCMS Service Center. This is a computer-generated tax invoice.
        </div>
      </div>
    </div>
  );
};

export default InvoiceView;
