import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomNavigation from '../components/BottomNavigation';
import { useAuth } from '../contexts/AuthContext';
import { paymentAPI, propertyAPI } from '../services/api';
import { format } from 'date-fns';

export default function Home({ navigation }) {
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B7280" />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={{ uri: user?.profilePicture || 'https://ui-avatars.com/api/?name=User&background=random' }}
            style={styles.profileImage}
          />
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Payment Overdue Card */}
        {paymentInfo && paymentInfo.overdueMonths > 0 && (
          <View style={styles.card}>
            <Text style={styles.overdueText}>Payment Overdue</Text>
            <Text style={styles.overdueMonths}>
              {paymentInfo.overdueMonths} month(s) outstanding
            </Text>
            <View style={styles.amountContainer}>
              <Text style={styles.amount}>
                RM {paymentInfo.overdueAmount?.toFixed(2) || '0.00'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.payNowButton}
              onPress={() => navigation.navigate('MakePayment')}
            >
              <Text style={styles.payNowButtonText}>Pay Now</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Property Information Card */}
        {propertyInfo && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="home-outline" size={20} color="#374151" />
              <Text style={styles.cardTitle}>Property Information</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Address:</Text>
              <Text style={styles.infoValue}>{propertyInfo.address || 'N/A'}</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Owner Name:</Text>
              <Text style={styles.infoValue}>{propertyInfo.ownerName || 'N/A'}</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Phone Number:</Text>
              <Text style={styles.infoValue}>{propertyInfo.phoneNumber || 'N/A'}</Text>
            </View>
          </View>
        )}

        {/* Payment Details Card */}
        {paymentInfo && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="receipt-outline" size={20} color="#374151" />
              <Text style={styles.cardTitle}>Payment Details</Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Monthly Fee:</Text>
              <Text style={styles.paymentValue}>RM {paymentInfo.monthlyFee || 0}</Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Next Due Date:</Text>
              <Text style={styles.paymentValue}>
                {paymentInfo.nextDueDate ? formatDate(paymentInfo.nextDueDate) : 'N/A'}
              </Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Last Payment:</Text>
              <Text style={styles.paymentValue}>
                {paymentInfo.lastPayment ? formatDate(paymentInfo.lastPayment) : 'N/A'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
      <BottomNavigation navigation={navigation} currentRoute="Home" route={navigation.getState()} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
  },
  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  overdueText: {
    color: '#DC2626',
    fontWeight: '600',
    marginBottom: 8,
  },
  overdueMonths: {
    color: '#374151',
    fontSize: 14,
    marginBottom: 12,
  },
  amountContainer: {
    marginBottom: 16,
  },
  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
  },
  payNowButton: {
    backgroundColor: '#60A5FA',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  payNowButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  infoSection: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  paymentLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  paymentValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});
