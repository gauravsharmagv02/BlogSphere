import React, { createContext, useState, useEffect, useCallback } from 'react';
import API, { setUnauthorizedHandler } from '../services/api';

export const AuthContext = createContext();

const extractAuthErrorMessage = (error, fallbackMessage) => {
  return (
    error.response?.data?.message ||
    (typeof error.response?.data === 'string' ? error.response.data : null) ||
    (error.request
      ? 'Network Error: Unable to reach the server. Please check your connection and try again.'
      : error.message || fallbackMessage)
  );
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Logout handler
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  // Synchronize auth state immediately when an authenticated request receives 401
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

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
  }, [logout]);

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
      return {
        success: false,
        message: extractAuthErrorMessage(error, 'Login failed. Please check credentials.')
      };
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
      return {
        success: false,
        message: extractAuthErrorMessage(error, 'Registration failed. Please try again.')
      };
    }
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
