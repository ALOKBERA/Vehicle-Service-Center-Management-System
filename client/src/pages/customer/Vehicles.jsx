import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Table from '../../components/Table';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/vehicles');
      setVehicles(res.data);
    } catch (err) {
      setError('Failed to load vehicles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleDelete = async (id, regNo) => {
    if (!window.confirm(`Are you sure you want to delete vehicle ${regNo}?`)) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api.delete(`/vehicles/${id}`);
      setSuccess(`Vehicle ${regNo} deleted successfully.`);
      setVehicles(vehicles.filter((v) => v._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete vehicle.');
    }
  };

  if (loading) {
    return <div className="state-message">Loading vehicles...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Registered Vehicles</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            Manage your personal garage and access vehicle service histories.
          </p>
        </div>

        <div className="btn-group">
          <div style={{ display: 'inline-flex', background: '#e2e8f0', padding: '3px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              style={{
                border: 'none',
                background: viewMode === 'grid' ? '#ffffff' : 'transparent',
                color: viewMode === 'grid' ? '#2563eb' : '#64748b',
                fontWeight: 600,
                fontSize: '13px',
                padding: '5px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: viewMode === 'grid' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Grid View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              style={{
                border: 'none',
                background: viewMode === 'table' ? '#ffffff' : 'transparent',
                color: viewMode === 'table' ? '#2563eb' : '#64748b',
                fontWeight: 600,
                fontSize: '13px',
                padding: '5px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: viewMode === 'table' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Table View
            </button>
          </div>

          <Link to="/customer/vehicles/new" className="btn">
            + Add New Vehicle
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {vehicles.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>No vehicles registered yet</h3>
          <p style={{ color: '#64748b', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
            Add your car, motorcycle or other vehicle to book instant certified maintenance.
          </p>
          <Link to="/customer/vehicles/new" className="btn">
            + Add Your First Vehicle
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="cards-grid">
          {vehicles.map((v) => (
            <div key={v._id} className="item-card">
              <div>
                <div className="item-card-header">
                  <div>
                    <div style={{ display: 'inline-block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', background: '#eff6ff', padding: '2px 8px', borderRadius: '4px', marginBottom: '4px' }}>
                      {v.type}
                    </div>
                    <h3 className="item-card-title">{v.make} {v.model}</h3>
                    <div className="item-card-subtitle">{v.year} Model</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '6px', fontWeight: 700, fontSize: '14px', letterSpacing: '0.5px' }}>
                    {v.registrationNumber}
                  </div>
                </div>

                <div className="specs-badge-list">
                  <span className="spec-chip">⛽ {v.fuelType}</span>
                  <span className="spec-chip">📅 {v.year}</span>
                  <span className="spec-chip">🏷️ {v.type}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '14px', marginTop: '10px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <Link to={`/customer/vehicles/${v._id}/history`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    History
                  </Link>
                  <Link to={`/customer/vehicles/${v._id}/edit`} className="btn btn-secondary btn-sm">
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(v._id, v.registrationNumber)}
                    className="btn btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <Table
            headers={['Registration No', 'Type', 'Make & Model', 'Year', 'Fuel Type', 'Actions']}
            emptyMessage="No vehicles registered."
          >
            {vehicles.map((v) => (
              <tr key={v._id}>
                <td>
                  <strong>{v.registrationNumber}</strong>
                </td>
                <td>{v.type}</td>
                <td>
                  {v.make} {v.model}
                </td>
                <td>{v.year}</td>
                <td>
                  <span className="spec-chip">{v.fuelType}</span>
                </td>
                <td>
                  <div className="btn-group">
                    <Link to={`/customer/vehicles/${v._id}/history`} className="btn btn-secondary btn-sm">
                      Service History
                    </Link>
                    <Link to={`/customer/vehicles/${v._id}/edit`} className="btn btn-secondary btn-sm">
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(v._id, v.registrationNumber)}
                      className="btn btn-danger btn-sm"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
