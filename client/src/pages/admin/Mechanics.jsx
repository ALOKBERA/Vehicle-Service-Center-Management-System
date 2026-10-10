import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import FormField from '../../components/FormField';
import Table from '../../components/Table';

const Mechanics = () => {
  const [mechanics, setMechanics] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchMechanics = async () => {
    try {
      const res = await api.get('/users/mechanics');
      setMechanics(res.data);
    } catch (err) {
      setError('Failed to fetch mechanics list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMechanics();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password.length < 6) {
      setError('Temporary password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/users/mechanics', formData);
      setSuccess(`Mechanic account for "${formData.name}" created successfully.`);
      setFormData({ name: '', email: '', phone: '', password: '' });
      setShowForm(false);
      fetchMechanics();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create mechanic account.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="state-message">Loading mechanics...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Mechanic Team Management</h1>
        <button
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            setError('');
            setSuccess('');
          }}
          className="btn"
        >
          {showForm ? 'Close Form' : '+ Add New Mechanic'}
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2 className="card-title" style={{ marginBottom: '16px' }}>
            Add Mechanic Account
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <FormField
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Suresh Kumar"
                required
              />

              <FormField
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. suresh@vscms.com"
                required
              />
            </div>

            <div className="form-row">
              <FormField
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543211"
                required
              />

              <FormField
                label="Temporary Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <div className="btn-group" style={{ marginTop: '8px' }}>
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Mechanic Account'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <Table
          headers={['Name', 'Email Address', 'Phone Number', 'Joined Date']}
          emptyMessage="No mechanics added yet."
        >
          {mechanics.map((mech) => (
            <tr key={mech._id}>
              <td>
                <strong>{mech.name}</strong>
              </td>
              <td>{mech.email}</td>
              <td>{mech.phone}</td>
              <td>{new Date(mech.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default Mechanics;
