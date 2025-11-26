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

    // 设置强制登出回调，用于处理 401 错误
    setForceLogoutCallback(() => {
      setUser(null);
      setIsAuthenticated(false);
    });

    // 清理函数
    return () => {
      setForceLogoutCallback(null);
    };
  }, []);

  // 登录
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
      return { success: false, message: error.message || '登录失败，请稍后重试' };
    }
  };

  // 注册
  const signup = async (phoneNumber, fullName, password, confirmPassword) => {
    try {
      const { authAPI } = await import('../services/api');
      const response = await authAPI.signup(phoneNumber, fullName, password, confirmPassword);
      
      if (response.code === 200) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true, data: response.data };
      } else {
        return { success: false, message: response.message, errors: response.errors };
      }
    } catch (error) {
      return { success: false, message: error.message || '注册失败，请稍后重试' };
    }
  };

  // 登出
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


  // 更新用户信息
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

