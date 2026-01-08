import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomNavigation from '../components/BottomNavigation';
import { paymentAPI } from '../services/api';
import { format } from 'date-fns';

export default function PaymentHistory({ navigation }) {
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
          setError(response.message || 'Failed to get payment history');
        }
      } catch (err) {
        setError(err.message || 'Failed to get payment history, please try again later');
        console.error('Fetch payment history error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [page]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  // Get payment method display name
  const getPaymentMethodName = (methodCode) => {
    const methods = {
      'fpx': 'FPX',
      'card': 'Credit Card',
      'tng': 'Touch N Go'
    };
    return methods[methodCode] || methodCode;
  };

  // Get status display style
  const getStatusStyle = (status) => {
    const statusMap = {
      'completed': { bg: '#D1FAE5', text: '#065F46' },
      'pending': { bg: '#FEF3C7', text: '#92400E' },
      'processing': { bg: '#DBEAFE', text: '#1E40AF' },
      'failed': { bg: '#FEE2E2', text: '#991B1B' },
      'cancelled': { bg: '#F3F4F6', text: '#374151' }
    };
    return statusMap[status] || statusMap['cancelled'];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B7280" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={styles.headerTitle}>Payment History</Text>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {history && (
          <>
            {/* Balance Amount Card */}
            {history.summary && (
              <>
                <View style={styles.balanceCard}>
                  <Text style={styles.balanceLabel}>
                    {history.summary.balance > 0 ? 'Outstanding Amount' : 'Credit Balance'}
                  </Text>
                  <Text style={[styles.balanceAmount, history.summary.balance <= 0 && { color: '#10B981' }]}>
                    {history.summary.balance > 0
                      ? `- RM ${parseFloat(history.summary.balance).toFixed(2)}`
                      : `+ RM ${Math.abs(parseFloat(history.summary.balance)).toFixed(2)}`
                    }
                  </Text>
                  {history.summary.overdueMonths > 0 ? (
                    <Text style={styles.balanceDescription}>
                      Payment has been overdue for {history.summary.overdueMonths} months.
                    </Text>
                  ) : (
                    <Text style={styles.balanceDescription}>
                      Account is up to date.
                    </Text>
                  )}

                </View>

                {/* Payment Summary Cards */}
                <View style={styles.summaryContainer}>
                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Last Payment</Text>
                    {history.summary.lastPayment ? (
                      <>
                        <Text style={styles.summaryAmount}>
                          RM {parseFloat(history.summary.lastPayment.amount || 0).toFixed(2)}
                        </Text>
                        <Text style={styles.summaryDate}>
                          {formatDate(history.summary.lastPayment.date)}
                        </Text>
                      </>
                    ) : (
                      <Text style={styles.summaryNoData}>No payment yet</Text>
                    )}
                  </View>
                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Next Payment</Text>
                    {history.summary.nextPayment ? (
                      <>
                        <Text style={styles.summaryAmount}>
                          RM {parseFloat(history.summary.nextPayment.amount || 0).toFixed(2)}
                        </Text>
                        <Text style={styles.summaryDate}>
                          {formatDate(history.summary.nextPayment.date)}
                        </Text>
                      </>
                    ) : (
                      <Text style={styles.summaryNoData}>N/A</Text>
                    )}
                  </View>
                </View>
              </>
            )}

            {/* Transaction History */}
            <View style={styles.historySection}>
              <Text style={styles.historyTitle}>TRANSACTION HISTORY</Text>
              {history.transactions && history.transactions.length > 0 ? (
                <>
                  {history.transactions.map((transaction) => {
                    const statusStyle = getStatusStyle(transaction.status);
                    return (
                      <View key={transaction.id} style={styles.transactionCard}>
                        <View style={styles.transactionLeft}>
                          <View style={styles.transactionIcon}>
                            <Ionicons name="card-outline" size={20} color="#6B7280" />
                          </View>
                          <View style={styles.transactionInfo}>
                            <Text style={styles.transactionAmount}>
                              RM {transaction.amount?.toFixed(2) || '0.00'}
                            </Text>
                            <Text style={styles.transactionDate}>
                              {formatDate(transaction.date)}
                            </Text>
                            <Text style={styles.transactionMethod}>
                              {transaction.method || getPaymentMethodName(transaction.methodCode)}
                            </Text>
                          </View>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                          <Text style={[styles.statusText, { color: statusStyle.text }]}>
                            {transaction.status || 'N/A'}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No payment records yet</Text>
                </View>
              )}

              {/* Pagination */}
              {history.pagination && history.pagination.totalPages > 1 && (
                <View style={styles.paginationContainer}>
                  <TouchableOpacity
                    onPress={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    style={[styles.paginationButton, page === 1 && styles.paginationButtonDisabled]}
                  >
                    <Text style={[styles.paginationButtonText, page === 1 && styles.paginationButtonTextDisabled]}>
                      Previous
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.paginationText}>
                    {page} / {history.pagination.totalPages}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setPage(p => Math.min(history.pagination.totalPages, p + 1))}
                    disabled={page >= history.pagination.totalPages}
                    style={[styles.paginationButton, page >= history.pagination.totalPages && styles.paginationButtonDisabled]}
                  >
                    <Text style={[styles.paginationButtonText, page >= history.pagination.totalPages && styles.paginationButtonTextDisabled]}>
                      Next
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
      <BottomNavigation navigation={navigation} currentRoute="PaymentHistory" route={navigation.getState()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    padding: 24,
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 24,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  balanceCard: {
    backgroundColor: '#DBEAFE',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 24,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 8,
  },
  balanceDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  summaryDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  summaryNoData: {
    fontSize: 14,
    color: '#6B7280',
  },
  historySection: {
    paddingHorizontal: 24,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  transactionLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  transactionMethod: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
  },
  paginationButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
  },
  paginationButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  paginationButtonText: {
    color: '#374151',
    fontSize: 14,
  },
  paginationButtonTextDisabled: {
    color: '#9CA3AF',
  },
  paginationText: {
    color: '#6B7280',
    fontSize: 14,
  },
});
