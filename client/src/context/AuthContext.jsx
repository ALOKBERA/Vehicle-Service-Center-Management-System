import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('vscms_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('vscms_token') || null);
  const [loading, setLoading] = useState(true);

  // Verify auth session on load
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('vscms_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('vscms_user', JSON.stringify(res.data.user));
        } catch (err) {
          localStorage.removeItem('vscms_token');
          localStorage.removeItem('vscms_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('vscms_token', newToken);
    localStorage.setItem('vscms_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('vscms_token', newToken);
    localStorage.setItem('vscms_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('vscms_token');
    localStorage.removeItem('vscms_user');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (name, phone) => {
    const res = await api.put('/users/me', { name, phone });
    const updatedUser = res.data.user;
    localStorage.setItem('vscms_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return updatedUser;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
