import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, FileText, Edit, LogOut } from 'lucide-react';
import BottomNavigation from '../components/BottomNavigation';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';

function Profile() {
  const { user: authUser, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await userAPI.getProfile();
        
        if (response.code === 200) {
          setUser(response.data);
          // 更新认证上下文中的用户信息
          updateUser(response.data);
        } else {
          setError(response.message || '获取用户信息失败');
        }
      } catch (err) {
        setError(err.message || '获取用户信息失败，请稍后重试');
        console.error('Fetch profile error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [updateUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
      // 即使登出失败，也清除本地状态并跳转
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  // 使用API返回的用户信息，如果没有则使用认证上下文中的用户信息
  const displayUser = user || authUser;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-md mx-auto px-6 py-6">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
          <div className="flex items-center mb-4">
            <img
              src={displayUser?.profilePicture || 'https://ui-avatars.com/api/?name=User&background=random'}
              alt={displayUser?.name || 'User'}
              className="w-16 h-16 rounded-full mr-4"
            />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-900 mb-1">{displayUser?.name || 'N/A'}</h2>
              <p className="text-sm text-gray-600">{displayUser?.address || 'N/A'}</p>
            </div>
          </div>
          <button className="flex items-center text-blue-500">
            <Edit size={16} className="mr-2" />
            <span className="text-sm font-medium">Edit Profile</span>
          </button>
        </div>

        {/* Contact Information Card */}
        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <User size={18} className="text-blue-500" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Contact Information</h2>
          </div>
          <div>
            <p className="text-gray-500 text-sm mb-1">Phone Number</p>
            <p className="text-lg font-bold text-gray-900">{displayUser?.phoneNumber || 'N/A'}</p>
          </div>
        </div>

        {/* Account Information Card */}
        {user && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <FileText size={18} className="text-green-500" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Account Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-gray-500 text-sm mb-1">Address</p>
                <p className="text-lg font-bold text-gray-900">{user.address || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Monthly Fee</p>
                <p className="text-lg font-bold text-gray-900">RM {user.monthlyFee || 0}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Current Balance</p>
                <p className="text-lg font-bold text-gray-900">RM {user.currentBalance || 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center text-red-600 py-4 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={20} className="mr-2" />
          <span className="font-semibold">Logout</span>
        </button>
      </div>

      <BottomNavigation />
    </div>
  );
}

export default Profile;

