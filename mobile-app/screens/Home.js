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

import { colors, spacing, typography } from '../styles/theme';
import { commonStyles } from '../styles/common';

export default function Home({ navigation }) {
  // ... (state and logic remain logic)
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
        setError(err.message || 'Failed to load data, please try again later');
        console.error('Fetch data error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
      <View style={commonStyles.centerContainer}>
        <ActivityIndicator size="large" color={colors.text.secondary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={commonStyles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={{ uri: user?.profilePicture || 'https://ui-avatars.com/api/?name=User&background=random' }}
            style={styles.profileImage}
          />
          <Text style={commonStyles.headerText}>{user?.name || 'User'}</Text>
        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={commonStyles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Financial Status Card */}
        {paymentInfo && (
          <View style={paymentInfo.balance > 0 ? [commonStyles.card, styles.cardOverdue] : commonStyles.card}>
            {paymentInfo.balance > 0 ? (
              // Overdue State
              <>
                <Text style={styles.overdueText}>Payment Overdue</Text>
                <Text style={styles.overdueMonths}>
                  {paymentInfo.overdueMonths} month(s) outstanding
                </Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.amount}>
                    RM {parseFloat(paymentInfo.balance).toFixed(2)}
                  </Text>
                </View>
              </>
            ) : paymentInfo.balance < 0 ? (
              // Overpaid / Credit State
              <>
                <Text style={styles.overpaidText}>Credit Balance</Text>
                <Text style={styles.overpaidDescription}>
                  You have an advance payment of
                </Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.overpaidAmount}>
                    RM {Math.abs(parseFloat(paymentInfo.balance)).toFixed(2)}
                  </Text>
                </View>
              </>
            ) : (
              // Current / Zero Balance State
              <>
                <Text style={styles.currentText}>All Caught Up</Text>
                <Text style={styles.currentDescription}>
                  No outstanding payment
                </Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.currentAmount}>RM 0.00</Text>
                </View>
              </>
            )}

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
          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <Ionicons name="home-outline" size={20} color={colors.primary} />
              <Text style={commonStyles.cardTitle}>Property Information</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={commonStyles.label}>Address:</Text>
              <Text style={commonStyles.value}>{propertyInfo.address || 'N/A'}</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={commonStyles.label}>Owner Name:</Text>
              <Text style={commonStyles.value}>{propertyInfo.ownerName || 'N/A'}</Text>
            </View>
            <View style={styles.infoSection}>
              <Text style={commonStyles.label}>Phone Number:</Text>
              <Text style={commonStyles.value}>{propertyInfo.phoneNumber || 'N/A'}</Text>
            </View>
          </View>
        )}

        {/* Payment Details Card */}
        {paymentInfo && (
          <View style={commonStyles.card}>
            <View style={commonStyles.cardHeader}>
              <Ionicons name="receipt-outline" size={20} color={colors.primary} />
              <Text style={commonStyles.cardTitle}>Payment Details</Text>
            </View>
            <View style={commonStyles.rowBetween}>
              <Text style={commonStyles.label}>Monthly Fee:</Text>
              <Text style={commonStyles.value}>RM {parseFloat(paymentInfo.monthlyFee || 0).toFixed(2)}</Text>
            </View>
            <View style={commonStyles.rowBetween}>
              <Text style={commonStyles.label}>Next Due Date:</Text>
              <Text style={commonStyles.value}>
                {paymentInfo.nextDueDate ? formatDate(paymentInfo.nextDueDate) : 'N/A'}
              </Text>
            </View>
            <View style={commonStyles.rowBetween}>
              <Text style={commonStyles.label}>Last Payment:</Text>
              <Text style={commonStyles.value}>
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
  loadingText: {
    marginTop: spacing.m,
    color: colors.text.secondary,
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
    padding: spacing.xl,
  },
  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: spacing.m,
  },
  errorContainer: {
    backgroundColor: colors.error.background,
    borderWidth: 1,
    borderColor: colors.error.border,
    borderRadius: 8,
    padding: spacing.m,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.l,
  },
  cardOverdue: {
    borderWidth: 1,
    borderColor: colors.error.background,
  },
  overpaidText: {
    color: colors.success.text,
    fontWeight: '600',
    marginBottom: spacing.s,
  },
  overpaidDescription: {
    color: colors.text.primary,
    fontSize: 14,
    marginBottom: spacing.m,
  },
  overpaidAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.success.text,
  },
  currentText: {
    color: colors.info.text,
    fontWeight: '600',
    marginBottom: spacing.s,
  },
  currentDescription: {
    color: colors.text.primary,
    fontSize: 14,
    marginBottom: spacing.m,
  },
  currentAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.info.text,
  },
  overdueText: {
    color: colors.error.text,
    fontWeight: '600',
    marginBottom: spacing.s,
  },
  overdueMonths: {
    color: colors.text.primary,
    fontSize: 14,
    marginBottom: spacing.m,
  },
  amountContainer: {
    marginBottom: spacing.l,
  },
  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  payNowButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.m,
    borderRadius: 12,
    alignItems: 'center',
  },
  payNowButtonText: {
    ...typography.button,
  },
  infoSection: {
    marginBottom: spacing.m,
  },
});
