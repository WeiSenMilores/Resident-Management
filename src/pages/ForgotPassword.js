import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';

function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!identifier) {
      setError('请输入手机号');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.forgotPassword(identifier);
      
      if (response.code === 200) {
        setSuccess(true);
      } else {
        setError(response.message || '操作失败，请稍后重试');
      }
    } catch (err) {
      setError(err.message || '操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50/30 flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">Oh, no!</h1>
          <h2 className="text-6xl font-bold text-gray-800 mb-4">I forgot</h2>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">
            Enter your phone number and we'll send you a link to change a new password
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
            密码重置链接已发送，请查收
          </div>
        )}

        {/* Input Field */}
        <form onSubmit={handleSubmit}>
          <div className="mb-8">
            <input
              type="text"
              placeholder="Phone Number"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-transparent border-0 border-b border-gray-300 focus:border-gray-800 focus:outline-none pb-2 text-gray-700 placeholder-gray-400"
              required
            />
          </div>

          {/* Forgot Password Button */}
          <button
            type="submit"
            disabled={loading || success}
            className="w-full bg-gray-800 text-white font-bold py-4 rounded-lg hover:bg-gray-700 transition-colors mb-6 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? '发送中...' : success ? '已发送' : 'Forgot Password'}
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

export default ForgotPassword;

