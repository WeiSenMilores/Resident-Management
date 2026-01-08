import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setForceLogoutCallback } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedUser = await api.getUser();
        const token = await api.getToken();

        if (savedUser && token) {
          setUser(savedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Init auth error:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Set force logout callback for handling 401 errors
    setForceLogoutCallback(() => {
      setUser(null);
      setIsAuthenticated(false);
    });

    // Cleanup function
    return () => {
      setForceLogoutCallback(null);
    };
  }, []);

  // Login
  const login = async (username, password, rememberMe) => {
    try {
      const { authAPI } = await import('../services/api');
      const response = await authAPI.login(username, password, rememberMe);

      if (response.code === 200) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      } else {
        return { success: false, message: response.message, errors: response.errors };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Login failed, please try again later' };
    }
  };

  // Signup
  const signup = async (phoneNumber, fullName, email, password, confirmPassword) => {
    try {
      const { authAPI } = await import('../services/api');
      const response = await authAPI.signup(phoneNumber, fullName, email, password, confirmPassword);

      if (response.code === 200) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      } else {
        return { success: false, message: response.message, errors: response.errors };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed, please try again later' };
    }
  };

  // Logout
  const logout = async () => {
    try {
      const { authAPI } = await import('../services/api');
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };


  // Update user info
  const updateUser = useCallback(async (userData) => {
    setUser(userData);
    await api.setUser(userData);
  }, []);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    signup,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

