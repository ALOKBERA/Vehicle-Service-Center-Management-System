import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NotFound = () => {
  const { user } = useAuth();

  const getHomePath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'mechanic') return '/mechanic/dashboard';
    return '/customer/dashboard';
  };

  return (
    <div className="card" style={{ maxWidth: '480px', margin: '60px auto', textAlign: 'center', padding: '40px 20px' }}>
      <h2 style={{ fontSize: '32px', marginBottom: '8px', color: '#1e293b' }}>404</h2>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>The page you are looking for does not exist.</p>
      <Link to={getHomePath()} className="btn">
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
