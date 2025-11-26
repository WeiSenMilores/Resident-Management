import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Receipt } from 'lucide-react';
import BottomNavigation from '../components/BottomNavigation';
import { useAuth } from '../contexts/AuthContext';
import { paymentAPI, propertyAPI } from '../services/api';
import { format } from 'date-fns';

function Home() {
  const { user } = useAuth();
  const [propertyInfo, setPropertyInfo] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        // 并行获取数据
        const [paymentResponse, propertyResponse] = await Promise.all([
          paymentAPI.getSummary(),
          propertyAPI.getInfo()
        ]);

        if (paymentResponse.code === 200) {
          setPaymentInfo(paymentResponse.data);
        }

        if (propertyResponse.code === 200) {
          setPropertyInfo(propertyResponse.data);
        }
      } catch (err) {
        setError(err.message || '加载数据失败，请稍后重试');
        console.error('Fetch data error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 格式化日期
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-md mx-auto px-6 py-6">
        {/* Header */}
        <div className="flex items-center mb-6">
          <img
            src={user?.profilePicture || 'https://ui-avatars.com/api/?name=User&background=random'}
            alt={user?.name || 'User'}
            className="w-12 h-12 rounded-full mr-3"
          />
          <h1 className="text-2xl font-bold text-gray-900">{user?.name || 'User'}</h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Payment Overdue Card */}
        {paymentInfo && paymentInfo.overdueMonths > 0 && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
            <p className="text-red-600 font-semibold mb-2">Payment Overdue</p>
            <p className="text-gray-700 text-sm mb-3">
              {paymentInfo.overdueMonths} month(s) outstanding
            </p>
            <div className="flex justify-between items-center mb-4">
              <span className="text-3xl font-bold text-gray-900">
                RM {paymentInfo.overdueAmount?.toFixed(2) || '0.00'}
              </span>
            </div>
            <Link to="/make-payment">
              <button className="w-full bg-blue-400 text-white font-bold py-3 rounded-xl hover:bg-blue-500 transition-colors">
                Pay Now
              </button>
            </Link>
          </div>
        )}

        {/* Property Information Card */}
        {propertyInfo && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
            <div className="flex items-center mb-4">
              <HomeIcon size={20} className="text-gray-700 mr-2" />
              <h2 className="text-lg font-bold text-gray-900">Property Information</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 text-sm mb-1">Address:</p>
                <p className="text-gray-900 font-semibold">{propertyInfo.address || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Owner Name:</p>
                <p className="text-gray-900 font-semibold">{propertyInfo.ownerName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Phone Number:</p>
                <p className="text-gray-900 font-semibold">{propertyInfo.phoneNumber || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Details Card */}
        {paymentInfo && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
            <div className="flex items-center mb-4">
              <Receipt size={20} className="text-gray-700 mr-2" />
              <h2 className="text-lg font-bold text-gray-900">Payment Details</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Monthly Fee:</span>
                <span className="text-gray-900 font-semibold">RM {paymentInfo.monthlyFee || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Next Due Date:</span>
                <span className="text-gray-900 font-semibold">
                  {paymentInfo.nextDueDate ? formatDate(paymentInfo.nextDueDate) : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Last Payment:</span>
                <span className="text-gray-900 font-semibold">
                  {paymentInfo.lastPayment ? formatDate(paymentInfo.lastPayment) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}

export default Home;

