import AsyncStorage from '@react-native-async-storage/async-storage';

// API CONSTANTS
// CHANGE THIS TO YOUR LOCAL IP ADDRESS if testing on physical device
// For Android Emulator use: 'http://10.0.2.2/tm_app/api'
// For iOS Simulator use: 'http://localhost/tm_app/api'
// For Physical Device use: 'http://192.168.X.X/tm_app/api' (Check your PC's IP)
// const BASE_URL = 'http://10.0.2.2/tm_app/api';
const BASE_URL = 'http://10.228.164.84:8000/backend/api';

// Force logout callback
let forceLogoutCallback = null;

export const setForceLogoutCallback = (callback) => {
  forceLogoutCallback = callback;
};

// Helper function for Auth Headers
const getHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// Helper function to handle API response
const handleResponse = async (response) => {
  const text = await response.text();
  try {
    const cleanText = text.replace(/^\uFEFF/, '').trim(); // Remove BOM and whitespace
    const data = JSON.parse(cleanText);
    if (!response.ok) {
      if (response.status === 401 && forceLogoutCallback) {
        forceLogoutCallback();
      }
      const error = (data && data.message) || response.statusText;
      throw new Error(error);
    }
    return data;
  } catch (err) {
    console.error('API Error:', text);
    console.error('Parse Error:', err);

    // Fallback: Try to extract JSON manually if mixed with garbage
    try {
      // Look for first { and last }
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        const potentialJson = text.substring(firstBrace, lastBrace + 1);
        const data = JSON.parse(potentialJson);
        if (data && (data.code || data.token)) return data;
      }
    } catch (e) { }

    const msg = text.length < 200 ? text : 'Network request failed (Parse Error)';
    throw new Error(msg);
  }
};

// Auth API
export const authAPI = {
  login: async (username, password, rememberMe) => {
    try {
      const response = await fetch(`${BASE_URL}/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await handleResponse(response);

      if (result.code === 200) {
        await AsyncStorage.setItem('token', result.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(result.data.user));
      }

      return result;
    } catch (error) {
      console.error('Login error:', error);
      return { code: 500, message: error.message };
    }
  },

  signup: async (phoneNumber, fullName, email, password, confirmPassword) => {
    if (password !== confirmPassword) {
      return { code: 400, message: 'Passwords do not match' };
    }

    try {
      const response = await fetch(`${BASE_URL}/signup.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, fullName, email, password }),
      });

      const result = await handleResponse(response);
      if (result.code === 200) {
        await AsyncStorage.setItem('token', result.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(result.data.user));
      }
      return result;
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },

  logout: async () => {
    try {
      await fetch(`${BASE_URL}/logout.php`); // Fire and forget
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch (e) {
      console.error(e);
    }
  },

  forgotPassword: async (identifier) => {
    try {
      const response = await fetch(`${BASE_URL}/forgot_password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },
};

// Payment API
export const paymentAPI = {
  getSummary: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/get_summary.php?username=${username}`, {
        headers: await getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },

  getHistory: async (page = 1, limit = 10) => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/get_history.php?username=${username}&page=${page}`, {
        headers: await getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },

  getCurrentDue: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/get_current_due.php?username=${username}`, {
        headers: await getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },

  create: async (amount, paymentMethod, description) => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/make_payment.php`, {
        method: 'POST',
        headers: await getHeaders(),
        body: JSON.stringify({
          username, // Pass username to identify user
          amount,
          paymentMethod,
          description
        }),
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },
};

// Property API
export const propertyAPI = {
  getInfo: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/get_info.php?username=${username}`, {
        headers: await getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },
};

// User API
export const userAPI = {
  getProfile: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr);
      const username = user?.username;

      const response = await fetch(`${BASE_URL}/get_profile.php?username=${username}`, {
        headers: await getHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { code: 500, message: error.message };
    }
  },

  updateProfile: async (userData) => {
    // Not implemented in backend yet
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    return { code: 200, message: 'Updated locally only', data: userData };
  },
};

// Default exported API object
const api = {
  getToken: async () => {
    return await AsyncStorage.getItem('token');
  },

  setToken: async (token) => {
    await AsyncStorage.setItem('token', token);
  },

  getUser: async () => {
    const userStr = await AsyncStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setUser: async (user) => {
    await AsyncStorage.setItem('user', JSON.stringify(user));
  },
};

export default api;
