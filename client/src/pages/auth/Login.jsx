import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/FormField';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login(formData.email, formData.password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'mechanic') {
        navigate('/mechanic/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (email, password) => {
    setFormData({ email, password });
    setError('');
  };

  return (
    <div className="auth-split-wrapper">
      {/* Left Banner Panel */}
      <div className="auth-hero-panel">
        <img
          src="/images/auth-banner.jpg"
          alt="Service Center Workshop"
          className="auth-hero-panel-img"
        />
        <div className="auth-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div className="brand-icon" style={{ width: '40px', height: '40px' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                <circle cx="7" cy="17" r="2" />
                <path d="M9 17h6" />
                <circle cx="17" cy="17" r="2" />
              </svg>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.5px' }}>VSCMS</h2>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.25, marginBottom: '12px', color: '#ffffff' }}>
            Precision Vehicle Servicing & Management
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
            Seamless tracking from online booking to certified mechanic diagnostics, live status updates, and transparent GST billing.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>&#10003;</span> Real-time service status lifecycle
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>&#10003;</span> Dedicated mechanic diagnostic workstation
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>&#10003;</span> Instant itemized invoices with 18% GST calculation
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, fontSize: '12px', color: '#94a3b8', marginTop: '24px' }}>
          &copy; {new Date().getFullYear()} Vehicle Service Center Management System
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="auth-form-panel">
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
            Welcome Back
          </h2>
          <p style={{ fontSize: '14px', color: '#64748b' }}>
            Enter your credentials to access your account.
          </p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <FormField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. customer@vscms.com"
            required
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />

          <button type="submit" className="btn" style={{ width: '100%', padding: '12px', marginTop: '6px' }} disabled={submitting}>
            {submitting ? 'Authenticating...' : 'Sign In to Account'}
          </button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '14px', textAlign: 'center', color: '#64748b' }}>
          Don't have an account? <Link to="/register" style={{ fontWeight: 600 }}>Create Customer Account</Link>
        </p>

        {/* Quick Fill Demo Roles */}
        <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748b', marginBottom: '10px' }}>
            Instant Demo Logins:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('admin@vscms.com', 'Admin@123')}
            >
              Admin
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('mech1@vscms.com', 'Mech@123')}
            >
              Mechanic
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('customer@vscms.com', 'Cust@123')}
            >
              Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
