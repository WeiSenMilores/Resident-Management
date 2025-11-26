import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('请输入用户名和密码');
      setLoading(false);
      return;
    }

    try {
      const result = await login(username, password, rememberMe);
      
      if (result.success) {
        navigate('/home');
      } else {
        setError(result.message || '登录失败，请稍后重试');
      }
    } catch (err) {
      setError(err.message || '登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">Hi!</h1>
          <h2 className="text-6xl font-bold text-gray-800 mb-3">Welcome</h2>
          <p className="text-gray-500 text-sm">
            Im waiting for you, please enter your detail
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Input Fields */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6 mb-6">
            {/* Username or Phone Number */}
            <div>
              <input
                type="text"
                placeholder="Username or Phone Number"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="flex justify-between items-center mb-8">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="mr-2 w-4 h-4 text-gray-600 border-gray-300 rounded focus:ring-gray-500"
              />
              <span className="text-gray-500 text-sm">Remember Me</span>
            </label>
            <Link to="/forgot-password" className="text-gray-500 text-sm hover:text-gray-700">
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-800 text-white font-bold py-4 rounded-lg hover:bg-gray-700 transition-colors mb-6 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? '登录中...' : 'Log In'}
          </button>
        </form>

        {/* Sign Up Link */}
        <div className="text-center">
          <span className="text-gray-500 text-sm">Don't have an account? </span>
          <Link to="/signup" className="font-bold text-gray-800 hover:text-gray-600">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;

