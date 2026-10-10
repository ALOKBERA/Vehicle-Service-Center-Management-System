import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import Vehicles from './pages/customer/Vehicles';
import VehicleForm from './pages/customer/VehicleForm';
import VehicleHistory from './pages/customer/VehicleHistory';
import BookService from './pages/customer/BookService';
import MyBookings from './pages/customer/MyBookings';
import CustomerBookingDetail from './pages/customer/BookingDetail';
import MyInvoices from './pages/customer/MyInvoices';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AllBookings from './pages/admin/AllBookings';
import AdminBookingDetail from './pages/admin/BookingDetail';
import Mechanics from './pages/admin/Mechanics';
import AdminInvoices from './pages/admin/Invoices';
import InvoiceForm from './pages/admin/InvoiceForm';

// Mechanic Pages
import MechanicDashboard from './pages/mechanic/Dashboard';
import MyJobs from './pages/mechanic/MyJobs';
import JobDetail from './pages/mechanic/JobDetail';

// Shared Pages
import Profile from './pages/shared/Profile';
import InvoiceView from './pages/shared/InvoiceView';
import NotFound from './pages/shared/NotFound';

// Root redirect component
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="state-message">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'mechanic') return <Navigate to="/mechanic/dashboard" replace />;
  return <Navigate to="/customer/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Root redirect */}
              <Route path="/" element={<RootRedirect />} />

              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Shared Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/invoices/:id" element={<InvoiceView />} />
              </Route>

              {/* Customer Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
                <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                <Route path="/customer/vehicles" element={<Vehicles />} />
                <Route path="/customer/vehicles/new" element={<VehicleForm />} />
                <Route path="/customer/vehicles/:id/edit" element={<VehicleForm />} />
                <Route path="/customer/vehicles/:id/history" element={<VehicleHistory />} />
                <Route path="/customer/book" element={<BookService />} />
                <Route path="/customer/bookings" element={<MyBookings />} />
                <Route path="/customer/bookings/:id" element={<CustomerBookingDetail />} />
                <Route path="/customer/invoices" element={<MyInvoices />} />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/bookings" element={<AllBookings />} />
                <Route path="/admin/bookings/:id" element={<AdminBookingDetail />} />
                <Route path="/admin/mechanics" element={<Mechanics />} />
                <Route path="/admin/invoices" element={<AdminInvoices />} />
                <Route path="/admin/invoices/new/:bookingId" element={<InvoiceForm />} />
              </Route>

              {/* Mechanic Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['mechanic']} />}>
                <Route path="/mechanic/dashboard" element={<MechanicDashboard />} />
                <Route path="/mechanic/jobs" element={<MyJobs />} />
                <Route path="/mechanic/jobs/:id" element={<JobDetail />} />
              </Route>

              {/* 404 Catch-All */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
