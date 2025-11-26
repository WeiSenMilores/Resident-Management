import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, CreditCard, Smartphone } from 'lucide-react';
import { paymentAPI } from '../services/api';

function MakePayment() {
  const navigate = useNavigate();
  const [paymentAmount, setPaymentAmount] = useState('current');
  const [customAmount, setCustomAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('');
  const [currentDue, setCurrentDue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCurrentDue = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await paymentAPI.getCurrentDue();
        
        if (response.code === 200) {
          setCurrentDue(response.data.currentDue || 0);
        } else {
          setError(response.message || '获取应付款信息失败');
        }
      } catch (err) {
        setError(err.message || '获取应付款信息失败，请稍后重试');
        console.error('Fetch current due error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentDue();
  }, []);

  const totalPayment = paymentAmount === 'current' ? currentDue : Number(customAmount) || 0;

  const paymentMethods = [
    { id: 'fpx', name: 'FPX Online Banking', icon: Globe },
    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard },
    { id: 'tng', name: 'Touch N Go E-Wallet', icon: Smartphone }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedMethod) {
      setError('请选择支付方式');
      return;
    }

    if (totalPayment <= 0) {
      setError('支付金额必须大于0');
      return;
    }

    setSubmitting(true);

    try {
      const description = paymentAmount === 'current' 
        ? `支付当前应付款 RM ${currentDue.toFixed(2)}`
        : `自定义支付 RM ${totalPayment.toFixed(2)}`;

      const response = await paymentAPI.create(totalPayment, selectedMethod, description);
      
      if (response.code === 200) {
        // 如果有支付链接，跳转到支付页面
        if (response.data.paymentUrl) {
          window.location.href = response.data.paymentUrl;
        } else {
          // 如果没有支付链接，跳转回首页
          navigate('/home');
        }
      } else {
        setError(response.message || '创建支付失败，请稍后重试');
      }
    } catch (err) {
      setError(err.message || '创建支付失败，请稍后重试');
      console.error('Create payment error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-8 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="max-w-md mx-auto px-6 py-6">
        {/* Header */}
        <button onClick={() => navigate('/home')} className="inline-block mb-4 text-gray-700">
          <span className="text-sm">← Back</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">Make Payment</h1>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Payment Amount Section */}
        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Amount</h2>
          
          <div className="space-y-3 mb-6">
            <button
              type="button"
              onClick={() => setPaymentAmount('current')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                paymentAmount === 'current'
                  ? 'bg-blue-50 border-blue-500'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="text-sm text-gray-600 mb-1">Current Due</p>
              <p className="text-2xl font-bold text-gray-900">RM {currentDue.toFixed(2)}</p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentAmount('custom')}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                paymentAmount === 'custom'
                  ? 'bg-blue-50 border-blue-500'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="text-center text-gray-900 font-semibold">Custom</p>
            </button>
          </div>

          {paymentAmount === 'custom' && (
            <div className="mb-4">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 text-gray-900"
              />
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <span className="text-gray-700 font-medium">Total Payment</span>
            <span className="text-2xl font-bold text-blue-600">RM {totalPayment.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Method Section */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h2>
          
          <div className="space-y-3">
            {paymentMethods.map((method) => {
              const IconComponent = method.icon;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethod(method.id)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${
                    selectedMethod === method.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                      <IconComponent size={20} className="text-gray-600" />
                    </div>
                    <span className="text-gray-900 font-medium">{method.name}</span>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedMethod === method.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedMethod === method.id && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Continue Payment Button */}
        <form onSubmit={handleSubmit}>
          <button
            type="submit"
            disabled={!selectedMethod || totalPayment <= 0 || submitting}
            className={`w-full py-4 rounded-xl font-bold text-white transition-colors ${
              selectedMethod && totalPayment > 0 && !submitting
                ? 'bg-gray-800 hover:bg-gray-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {submitting ? '处理中...' : 'Continue Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default MakePayment;

