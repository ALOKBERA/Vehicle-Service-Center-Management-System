import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import FormField from '../../components/FormField';

const BookService = () => {
  const [vehicles, setVehicles] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceTypeIds: [],
    preferredDate: '',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, srvRes] = await Promise.all([
          api.get('/vehicles'),
          api.get('/service-types'),
        ]);

        setVehicles(vehRes.data);
        setServiceTypes(srvRes.data);

        // Preselect first vehicle if available
        if (vehRes.data.length > 0) {
          setFormData((prev) => ({ ...prev, vehicleId: vehRes.data[0]._id }));
        }
      } catch (err) {
        setError('Failed to load vehicle or service list.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSelectVehicle = (vehicle) => {
    const prevVehicle = vehicles.find((v) => v._id === formData.vehicleId);
    const typeChanged = !prevVehicle || prevVehicle.type !== vehicle.type;
    setFormData((prev) => ({
      ...prev,
      vehicleId: vehicle._id,
      serviceTypeIds: typeChanged ? [] : prev.serviceTypeIds,
    }));
    if (error) setError('');
  };

  const handleToggleService = (serviceId) => {
    setFormData((prev) => {
      const exists = prev.serviceTypeIds.includes(serviceId);
      return {
        ...prev,
        serviceTypeIds: exists
          ? prev.serviceTypeIds.filter((id) => id !== serviceId)
          : [...prev.serviceTypeIds, serviceId],
      };
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.vehicleId) {
      setError('Please select a vehicle.');
      return;
    }
    if (formData.serviceTypeIds.length === 0) {
      setError('Please select at least one service package.');
      return;
    }
    if (!formData.preferredDate) {
      setError('Please select a preferred date.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', formData);
      navigate('/customer/bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book service.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="state-message">Loading booking options...</div>;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicleId);
  const availableServices = selectedVehicle
    ? serviceTypes.filter((s) => s.vehicleType === selectedVehicle.type)
    : [];
  const selectedServices = availableServices.filter((s) =>
    formData.serviceTypeIds.includes(s._id)
  );
  const baseTotal = selectedServices.reduce((sum, s) => sum + Number(s.basePrice || 0), 0);
  const estimatedGst = baseTotal * 0.18;
  const estimatedTotal = baseTotal + estimatedGst;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Vehicle Service</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>
            Choose your vehicle, select the service package, and pick your preferred appointment date.
          </p>
        </div>
        <Link to="/customer/dashboard" className="btn btn-secondary btn-sm">
          &larr; Back to Dashboard
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p style={{ marginBottom: '16px', color: '#475569', fontSize: '15px' }}>
            You haven't added any vehicles to your account yet. Please add a vehicle before booking a service.
          </p>
          <Link to="/customer/vehicles/new" className="btn">
            + Add Vehicle First
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
            {/* Left Options */}
            <div>
              {/* Step 1: Vehicle Selection */}
              <div className="card">
                <h2 className="card-title" style={{ marginBottom: '16px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>
                    1
                  </span>
                  Select Vehicle
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
                  {vehicles.map((v) => (
                    <div
                      key={v._id}
                      onClick={() => handleSelectVehicle(v)}
                      className={`service-choice-card ${formData.vehicleId === v._id ? 'selected' : ''}`}
                      style={{ padding: '14px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>{v.registrationNumber}</span>
                        <span style={{ fontSize: '11px', background: '#eff6ff', color: '#2563eb', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                          {v.type}
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#475569' }}>
                        {v.make} {v.model} ({v.year})
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 2: Service Selection */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <h2 className="card-title" style={{ marginBottom: 0 }}>
                    <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>
                      2
                    </span>
                    Choose Service Packages
                    {selectedVehicle && (
                      <span style={{ fontSize: '12px', background: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                        {selectedVehicle.type} Services
                      </span>
                    )}
                  </h2>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Select one or more packages
                  </span>
                </div>

                {availableServices.length === 0 ? (
                  <div className="state-message" style={{ padding: '24px' }}>
                    No service packages available for this vehicle type.
                  </div>
                ) : (
                  <div className="service-select-grid">
                    {availableServices.map((st) => {
                      const isSelected = formData.serviceTypeIds.includes(st._id);
                      return (
                        <div
                          key={st._id}
                          onClick={() => handleToggleService(st._id)}
                          className={`service-choice-card ${isSelected ? 'selected' : ''}`}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>{st.name}</div>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                aria-label={`Select ${st.name}`}
                                style={{ width: '16px', height: '16px', accentColor: '#2563eb', cursor: 'pointer' }}
                              />
                            </div>
                            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', lineHeight: 1.4 }}>
                              {st.description}
                            </div>
                          </div>
                          <div className="service-choice-price">
                            ₹{st.basePrice}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Step 3: Date & Notes */}
              <div className="card">
                <h2 className="card-title" style={{ marginBottom: '16px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>
                    3
                  </span>
                  Appointment Schedule & Issue Notes
                </h2>

                <FormField
                  label="Preferred Service Date"
                  name="preferredDate"
                  type="date"
                  min={todayStr}
                  value={formData.preferredDate}
                  onChange={handleChange}
                  required
                />

                <FormField
                  label="Additional Notes / Issue Description (Optional)"
                  name="notes"
                  as="textarea"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Describe specific symptoms, warning lights, or maintenance requests for our mechanics..."
                />
              </div>
            </div>

            {/* Right Booking Summary Sidebar */}
            <div className="card" style={{ position: 'sticky', top: '88px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                Booking Summary
              </h3>

              {selectedVehicle && (
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Selected Vehicle</div>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{selectedVehicle.registrationNumber}</div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>{selectedVehicle.make} {selectedVehicle.model}</div>
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: '6px' }}>
                  Selected Services ({selectedServices.length})
                </div>
                {selectedServices.length === 0 ? (
                  <div style={{ fontSize: '13px', color: '#94a3b8' }}>No service packages selected yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedServices.map((s) => (
                      <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ fontWeight: 600, color: '#2563eb' }}>{s.name}</span>
                        <span style={{ color: '#334155', fontWeight: 600 }}>₹{s.basePrice}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '12px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Base Services Total:</span>
                  <span>₹{baseTotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                  <span>Est. GST (18%):</span>
                  <span>₹{estimatedGst.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: '#0f172a', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  <span>Est. Total:</span>
                  <span style={{ color: '#2563eb' }}>₹{estimatedTotal.toFixed(2)}</span>
                </div>
              </div>

              <button type="submit" className="btn" style={{ width: '100%', padding: '12px', fontSize: '15px' }} disabled={submitting}>
                {submitting ? 'Confirming Booking...' : 'Confirm & Book Service'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default BookService;
