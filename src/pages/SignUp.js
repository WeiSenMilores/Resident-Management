import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 验证
    if (!phoneNumber || !fullName || !password || !confirmPassword) {
      setError('请填写所有字段');
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    if (password.length < 6 || !/\d/.test(password)) {
      setError('密码至少6位，且必须包含数字');
      return;
    }

    setLoading(true);

    try {
      const result = await signup(phoneNumber, fullName, password, confirmPassword);
      
      if (result.success) {
        navigate('/home');
      } else {
        setError(result.message || '注册失败，请稍后重试');
        if (result.errors && result.errors.length > 0) {
          const errorMessages = result.errors.map(err => err.message).join(', ');
          setError(errorMessages);
        }
      }
    } catch (err) {
      setError(err.message || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">Hi!</h1>
          <h2 className="text-6xl font-bold text-gray-800 mb-3">Welcome</h2>
          <p className="text-gray-500 text-sm">
            Let's create an account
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
          <div className="space-y-6 mb-8">
            {/* Phone Number */}
            <div>
              <input
                type="tel"
                placeholder="Phone Number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400"
                required
              />
            </div>

            {/* Full Name */}
            <div>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400"
                required
              />
            </div>

            {/* Password */}
            <div>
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
              <p className="text-gray-400 text-xs mt-1">
                Must contain a number and least of 6 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-0 top-0 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="text-gray-400 text-xs mt-1">
                Must contain a number and least of 6 characters.
              </p>
            </div>
          </div>

          {/* Sign Up Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-800 text-white font-bold py-4 rounded-lg hover:bg-gray-700 transition-colors mb-6 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? '注册中...' : 'Sign Up'}
          </button>
        </form>

        {/* Log In Link */}
        <div className="text-center">
          <span className="text-gray-500 text-sm">Have an account? </span>
          <Link to="/login" className="font-bold text-gray-800 hover:text-gray-600">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SignUp;

