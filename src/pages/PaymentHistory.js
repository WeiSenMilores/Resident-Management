import { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import BottomNavigation from '../components/BottomNavigation';
import { paymentAPI } from '../services/api';
import { format } from 'date-fns';

function PaymentHistory() {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await paymentAPI.getHistory(page, limit);
        
        if (response.code === 200) {
          setHistory(response.data);
        } else {
          setError(response.message || '获取支付历史失败');
        }
      } catch (err) {
        setError(err.message || '获取支付历史失败，请稍后重试');
        console.error('Fetch payment history error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [page]);

  // 格式化日期
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  // 获取支付方式显示名称
  const getPaymentMethodName = (methodCode) => {
    const methods = {
      'fpx': 'FPX',
      'card': 'Credit Card',
      'tng': 'Touch N Go'
    };
    return methods[methodCode] || methodCode;
  };

  // 获取状态显示样式
  const getStatusStyle = (status) => {
    const styles = {
      'completed': 'bg-green-100 text-green-700',
      'pending': 'bg-yellow-100 text-yellow-700',
      'processing': 'bg-blue-100 text-blue-700',
      'failed': 'bg-red-100 text-red-700',
      'cancelled': 'bg-gray-100 text-gray-700'
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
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
        <h1 className="text-2xl font-bold text-gray-900 text-center mb-6">Payment History</h1>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {history && (
          <>
            {/* Balance Amount Card */}
            {history.summary && (
              <>
                <div className="bg-blue-100 rounded-2xl p-6 mb-4 shadow-sm">
                  <p className="text-gray-600 text-sm mb-2">Balance Amount</p>
                  <p className="text-4xl font-bold text-red-600 mb-2">
                    - RM {history.summary.balance?.toFixed(2) || '0.00'}
                  </p>
                  {history.summary.overdueMonths > 0 && (
                    <p className="text-gray-600 text-sm">
                      Payment has been overdue for {history.summary.overdueMonths} months.
                    </p>
                  )}
                </div>

                {/* Payment Summary Cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <p className="text-gray-500 text-sm mb-2">Last Payment</p>
                    {history.summary.lastPayment ? (
                      <>
                        <p className="text-2xl font-bold text-gray-900 mb-1">
                          RM {history.summary.lastPayment.amount?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {formatDate(history.summary.lastPayment.date)}
                        </p>
                      </>
                    ) : (
                      <p className="text-gray-500 text-sm">No payment yet</p>
                    )}
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <p className="text-gray-500 text-sm mb-2">Next Payment</p>
                    {history.summary.nextPayment ? (
                      <>
                        <p className="text-2xl font-bold text-gray-900 mb-1">
                          RM {history.summary.nextPayment.amount?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {formatDate(history.summary.nextPayment.date)}
                        </p>
                      </>
                    ) : (
                      <p className="text-gray-500 text-sm">N/A</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Transaction History */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">TRANSACTION HISTORY</h2>
              {history.transactions && history.transactions.length > 0 ? (
                <div className="space-y-3">
                  {history.transactions.map((transaction) => (
                    <div key={transaction.id} className="bg-white rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center flex-1">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                            <CreditCard size={20} className="text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-lg font-bold text-gray-900">
                              RM {transaction.amount?.toFixed(2) || '0.00'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDate(transaction.date)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {transaction.method || getPaymentMethodName(transaction.methodCode)}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(transaction.status)}`}>
                          {transaction.status || 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-6 text-center">
                  <p className="text-gray-500">暂无支付记录</p>
                </div>
              )}

              {/* Pagination */}
              {history.pagination && history.pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-6">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <span className="text-gray-600">
                    {page} / {history.pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(history.pagination.totalPages, p + 1))}
                    disabled={page >= history.pagination.totalPages}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}

export default PaymentHistory;

