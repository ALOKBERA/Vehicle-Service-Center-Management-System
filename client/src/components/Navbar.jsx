import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'mechanic') return '/mechanic/dashboard';
    return '/customer/dashboard';
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={getDashboardPath()} className="navbar-brand">
          <div className="brand-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <path d="M9 17h6" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </div>
          <span>VSCMS</span>
          {user && <span className="badge-role">{user.role}</span>}
        </Link>

        {user && (
          <ul className="navbar-links">
            {/* Customer Links */}
            {user.role === 'customer' && (
              <>
                <li>
                  <NavLink to="/customer/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/customer/vehicles" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Vehicles
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/customer/book" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Book Service
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/customer/bookings" className={({ isActive }) => (isActive ? 'active' : '')}>
                    My Bookings
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/customer/invoices" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Invoices
                  </NavLink>
                </li>
              </>
            )}

            {/* Admin Links */}
            {user.role === 'admin' && (
              <>
                <li>
                  <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/bookings" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Bookings
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/mechanics" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Mechanics
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/invoices" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Billing & Invoices
                  </NavLink>
                </li>
              </>
            )}

            {/* Mechanic Links */}
            {user.role === 'mechanic' && (
              <>
                <li>
                  <NavLink to="/mechanic/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/mechanic/jobs" className={({ isActive }) => (isActive ? 'active' : '')}>
                    My Jobs
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        )}

        <div className="navbar-user">
          {user ? (
            <>
              <Link to="/profile" className="user-profile-badge" title="Manage Profile">
                <div className="avatar-circle">{userInitial}</div>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" type="button">
                Logout
              </button>
            </>
          ) : (
            <div className="btn-group">
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
