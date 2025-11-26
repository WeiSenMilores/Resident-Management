// Mock data
const MOCK_USER = {
    id: '1',
    name: 'Lee Wei',
    email: 'leewe@example.com',
    phoneNumber: '0123456789',
    profilePicture: 'https://ui-avatars.com/api/?name=Lee+Wei&background=0D8ABC&color=fff',
    role: 'resident'
};

const MOCK_PROPERTY = {
    id: 'p1',
    address: '123, Jalan Taman 1, Taman Maintenance',
    ownerName: 'Lee Wei',
    phoneNumber: '0123456789',
    type: 'Terrace House'
};

const MOCK_PAYMENT_SUMMARY = {
    overdueMonths: 2,
    overdueAmount: 200.00,
    monthlyFee: 100.00,
    nextDueDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
    lastPayment: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString()
};

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Local Storage Keys
const TOKEN_KEY = 'taman_auth_token';
const USER_KEY = 'taman_user';

// Auth API
export const authAPI = {
    login: async (username, password, rememberMe) => {
        await delay(1000);
        // Mock successful login
        if (username && password) {
            const token = 'mock-jwt-token';
            const user = { ...MOCK_USER, name: username }; // Use provided username for demo

            if (rememberMe) {
                localStorage.setItem(TOKEN_KEY, token);
                localStorage.setItem(USER_KEY, JSON.stringify(user));
            } else {
                sessionStorage.setItem(TOKEN_KEY, token);
                sessionStorage.setItem(USER_KEY, JSON.stringify(user));
            }

            return {
                code: 200,
                message: 'Login successful',
                data: { user, token }
            };
        }
        return {
            code: 401,
            message: 'Invalid credentials'
        };
    },

    signup: async (phoneNumber, fullName, password, confirmPassword) => {
        await delay(1000);
        if (password !== confirmPassword) {
            return {
                code: 400,
                message: 'Passwords do not match'
            };
        }

        const user = {
            ...MOCK_USER,
            name: fullName,
            phoneNumber: phoneNumber
        };
        const token = 'mock-jwt-token';

        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));

        return {
            code: 200,
            message: 'Signup successful',
            data: { user, token }
        };
    },

    logout: async () => {
        await delay(500);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        return { code: 200, message: 'Logout successful' };
    }
};

// Payment API
export const paymentAPI = {
    getSummary: async () => {
        await delay(800);
        return {
            code: 200,
            data: MOCK_PAYMENT_SUMMARY
        };
    },

    getCurrentDue: async () => {
        await delay(600);
        return {
            code: 200,
            data: {
                currentDue: MOCK_PAYMENT_SUMMARY.overdueAmount
            }
        };
    },

    create: async (amount, method, description) => {
        await delay(1500);
        return {
            code: 200,
            message: 'Payment created successfully',
            data: {
                paymentId: 'pay_' + Math.random().toString(36).substr(2, 9),
                amount,
                method,
                status: 'success',
                // For demo purposes, we can simulate a redirect URL or just success
                // paymentUrl: 'https://payment-gateway.example.com/...' 
            }
        };
    }
};

// Property API
export const propertyAPI = {
    getInfo: async () => {
        await delay(700);
        return {
            code: 200,
            data: MOCK_PROPERTY
        };
    }
};

// User API
export const userAPI = {
    getProfile: async () => {
        await delay(500);
        return {
            code: 200,
            data: MOCK_USER
        };
    }
};

// Default export with helper methods
const api = {
    getToken: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
    getUser: () => {
        const userStr = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
        return userStr ? JSON.parse(userStr) : null;
    },
    setUser: (user) => {
        if (localStorage.getItem(TOKEN_KEY)) {
            localStorage.setItem(USER_KEY, JSON.stringify(user));
        } else if (sessionStorage.getItem(TOKEN_KEY)) {
            sessionStorage.setItem(USER_KEY, JSON.stringify(user));
        }
    },
    ...authAPI,
    ...paymentAPI,
    ...propertyAPI,
    ...userAPI
};

export default api;
