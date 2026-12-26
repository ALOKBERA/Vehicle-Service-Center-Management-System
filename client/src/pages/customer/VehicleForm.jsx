import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import FormField from '../../components/FormField';

const VehicleForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    registrationNumber: '',
    type: 'Car',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    fuelType: 'Petrol',
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      const fetchVehicle = async () => {
        try {
          const res = await api.get(`/vehicles/${id}`);
          setFormData({
            registrationNumber: res.data.registrationNumber,
            type: res.data.type,
            make: res.data.make,
            model: res.data.model,
            year: res.data.year,
            fuelType: res.data.fuelType,
          });
        } catch (err) {
          setError('Failed to fetch vehicle details.');
        } finally {
          setLoading(false);
        }
      };
      fetchVehicle();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isEdit) {
        await api.put(`/vehicles/${id}`, formData);
      } else {
        await api.post('/vehicles', formData);
      }
      navigate('/customer/vehicles');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save vehicle.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="state-message">Loading vehicle data...</div>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</h1>
        <Link to="/customer/vehicles" className="btn btn-secondary btn-sm">
          &larr; Back to Vehicles
        </Link>
      </div>

      <div className="card">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <FormField
            label="Registration Number"
            name="registrationNumber"
            value={formData.registrationNumber}
            onChange={handleChange}
            placeholder="e.g. MH02AB1234"
            required
          />

          <div className="form-row">
            <FormField
              label="Vehicle Type"
              name="type"
              as="select"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="Car">Car</option>
              <option value="Bike">Bike</option>
              <option value="Rickshaw">Rickshaw</option>
              <option value="Bus">Bus</option>
            </FormField>

            <FormField
              label="Fuel Type"
              name="fuelType"
              as="select"
              value={formData.fuelType}
              onChange={handleChange}
              required
            >
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="Electric">Electric</option>
            </FormField>
          </div>

          <div className="form-row">
            <FormField
              label="Make / Brand"
              name="make"
              value={formData.make}
              onChange={handleChange}
              placeholder="e.g. Hyundai, Honda, Tata"
              required
            />

            <FormField
              label="Model"
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="e.g. i20, City, Nexon"
              required
            />
          </div>

          <FormField
            label="Manufacturing Year"
            name="year"
            type="number"
            min="1980"
            max={new Date().getFullYear() + 1}
            value={formData.year}
            onChange={handleChange}
            required
          />

          <div className="btn-group" style={{ marginTop: '8px' }}>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
            <Link to="/customer/vehicles" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VehicleForm;
