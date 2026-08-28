import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Check auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await API.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setToken(storedToken);
          } else {
            logout();
          }
        } catch (error) {
          console.error('Failed to verify token:', error);
          logout();
        }
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token: newToken, user: userData } = res.data;
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        return { success: true, data: res.data };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (error) {
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
      const message =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        (error.request
          ? `Network Error: Cannot reach server at http://${currentHost}:5000. Please ensure backend is running.`
          : error.message || 'Login failed. Please check credentials.');
      return { success: false, message };
    }
  };

  // Register handler
  const register = async (name, email, password, confirmPassword) => {
    try {
      const res = await API.post('/auth/register', {
        name,
        email,
        password,
        confirmPassword
      });
      if (res.data.success) {
        const { token: newToken, user: userData } = res.data;
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        return { success: true, data: res.data };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (error) {
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
      const message =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        (error.request
          ? `Network Error: Cannot reach server at http://${currentHost}:5000. Please ensure backend is running.`
          : error.message || 'Registration failed. Please try again.');
      return { success: false, message };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user && !!token,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
