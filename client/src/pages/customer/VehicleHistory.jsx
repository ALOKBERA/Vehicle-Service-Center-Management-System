import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { getBookingServicesLabel, getBookingBaseTotal } from '../../utils/bookingServices';
import Table from '../../components/Table';

const VehicleHistory = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/vehicles/${id}/history`);
        setData(res.data);
      } catch (err) {
        setError('Failed to fetch vehicle service history.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [id]);

  if (loading) {
    return <div className="state-message">Loading service history...</div>;
  }

  if (error || !data) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <div className="alert alert-danger">{error || 'Vehicle not found.'}</div>
        <Link to="/customer/vehicles" className="btn btn-secondary">
          Back to Vehicles
        </Link>
      </div>
    );
  }

  const { vehicle, bookings } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service History: {vehicle.registrationNumber}</h1>
          <div style={{ color: '#64748b', fontSize: '13px' }}>
            {vehicle.make} {vehicle.model} ({vehicle.year}) — Fuel: {vehicle.fuelType}
          </div>
        </div>
        <div className="btn-group">
          <Link to="/customer/vehicles" className="btn btn-secondary btn-sm">
            &larr; Back to Vehicles
          </Link>
          <Link to="/customer/book" className="btn btn-sm">
            + Book Service
          </Link>
        </div>
      </div>

      <div className="card">
        <Table
          headers={['Service Date', 'Service Type', 'Base Price', 'Mechanic', 'Status', 'Mechanic Work Notes', 'Action']}
          emptyMessage="No service bookings found for this vehicle."
        >
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td>{new Date(booking.preferredDate).toLocaleDateString()}</td>
              <td>
                <strong>{getBookingServicesLabel(booking)}</strong>
              </td>
              <td>₹{getBookingBaseTotal(booking)}</td>
              <td>{booking.mechanic ? booking.mechanic.name : '—'}</td>
              <td>
                <StatusBadge status={booking.status} />
              </td>
              <td style={{ maxWidth: '200px' }}>
                {booking.mechanicNote || <span style={{ color: '#94a3b8' }}>—</span>}
              </td>
              <td>
                <Link to={`/customer/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default VehicleHistory;
