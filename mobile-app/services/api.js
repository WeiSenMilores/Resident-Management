import AsyncStorage from '@react-native-async-storage/async-storage';

// 强制登出回调
let forceLogoutCallback = null;

export const setForceLogoutCallback = (callback) => {
  forceLogoutCallback = callback;
};

// Mock delay to simulate network request
const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user data
const MOCK_USER = {
  id: 1,
  username: 'demo',
  fullName: 'Demo User',
  phoneNumber: '0123456789',
  email: 'demo@example.com',
};

// Mock property data
const MOCK_PROPERTY = {
  address: 'No. 123, Jalan Taman',
  propertyType: 'Terrace House',
  lotNumber: 'LOT-123',
  monthlyFee: 150.00,
};

// Mock payment history
const MOCK_PAYMENT_HISTORY = [
  {
    id: 1,
    date: '2024-01-15',
    amount: 150.00,
    status: 'Paid',
    method: 'FPX Online Banking',
    description: 'Monthly Maintenance Fee - January 2024',
  },
  {
    id: 2,
    date: '2023-12-15',
    amount: 150.00,
    status: 'Paid',
    method: 'Credit Card',
    description: 'Monthly Maintenance Fee - December 2023',
  },
  {
    id: 3,
    date: '2023-11-15',
    amount: 150.00,
    status: 'Paid',
    method: 'Touch N Go E-Wallet',
    description: 'Monthly Maintenance Fee - November 2023',
  },
];

// 认证 API (Mock)
export const authAPI = {
  login: async (username, password, rememberMe) => {
    await mockDelay();

    // Simple mock validation
    if (username && password) {
      const mockToken = 'mock-token-' + Date.now();
      await AsyncStorage.setItem('token', mockToken);
      await AsyncStorage.setItem('user', JSON.stringify(MOCK_USER));

      return {
        code: 200,
        message: 'Login successful',
        data: {
          token: mockToken,
          user: MOCK_USER,
        },
      };
    }

    return {
      code: 400,
      message: 'Invalid credentials',
      errors: [{ field: 'username', message: 'Invalid username or password' }],
    };
  },

  signup: async (phoneNumber, fullName, password, confirmPassword) => {
    await mockDelay();

    if (password !== confirmPassword) {
      return {
        code: 400,
        message: 'Passwords do not match',
        errors: [{ field: 'confirmPassword', message: 'Passwords do not match' }],
      };
    }

    const newUser = {
      ...MOCK_USER,
      phoneNumber,
      fullName,
    };

    const mockToken = 'mock-token-' + Date.now();
    await AsyncStorage.setItem('token', mockToken);
    await AsyncStorage.setItem('user', JSON.stringify(newUser));

    return {
      code: 200,
      message: 'Signup successful',
      data: {
        token: mockToken,
        user: newUser,
      },
    };
  },

  logout: async () => {
    await mockDelay(200);
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },

  forgotPassword: async (identifier) => {
    await mockDelay();
    return {
      code: 200,
      message: 'Password reset instructions sent to your phone',
      data: {},
    };
  },
};

// 支付 API (Mock)
export const paymentAPI = {
  getSummary: async () => {
    await mockDelay();
    return {
      code: 200,
      message: 'Success',
      data: {
        currentDue: 150.00,
        dueDate: '2024-02-15',
        lastPaymentDate: '2024-01-15',
        lastPaymentAmount: 150.00,
        totalPaid: 450.00,
        status: 'Current',
      },
    };
  },

  getHistory: async (page = 1, limit = 10) => {
    await mockDelay();
    return {
      code: 200,
      message: 'Success',
      data: MOCK_PAYMENT_HISTORY,
    };
  },

  getCurrentDue: async () => {
    await mockDelay();
    return {
      code: 200,
      message: 'Success',
      data: {
        currentDue: 150.00,
      },
    };
  },

  create: async (amount, paymentMethod, description) => {
    await mockDelay(1000);
    return {
      code: 200,
      message: 'Payment created successfully',
      data: {
        paymentId: 'PAY-' + Date.now(),
        amount,
        paymentMethod,
        description,
        status: 'Success',
        // No paymentUrl for mock - will just navigate back to home
      },
    };
  },
};

// 物业 API (Mock)
export const propertyAPI = {
  getInfo: async () => {
    await mockDelay();
    return {
      code: 200,
      message: 'Success',
      data: MOCK_PROPERTY,
    };
  },
};

// 用户 API (Mock)
export const userAPI = {
  getProfile: async () => {
    await mockDelay();
    const userStr = await AsyncStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : MOCK_USER;

    return {
      code: 200,
      message: 'Success',
      data: {
        ...user,
        ...MOCK_PROPERTY,
      },
    };
  },

  updateProfile: async (userData) => {
    await mockDelay();
    await AsyncStorage.setItem('user', JSON.stringify(userData));

    return {
      code: 200,
      message: 'Profile updated successfully',
      data: userData,
    };
  },
};

// 默认导出的 API 对象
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

