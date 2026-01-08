import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { paymentAPI } from '../services/api';

export default function MakePayment({ navigation }) {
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
          setError(response.message || 'Failed to get payment details');
        }
      } catch (err) {
        setError(err.message || 'Failed to get payment details, please try again later');
        console.error('Fetch current due error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentDue();
  }, []);

  const totalPayment = paymentAmount === 'current' ? currentDue : Number(customAmount) || 0;

  const paymentMethods = [
    { id: 'fpx', name: 'FPX Online Banking', icon: 'globe-outline' },
    { id: 'card', name: 'Credit/Debit Card', icon: 'card-outline' },
    { id: 'tng', name: 'Touch N Go E-Wallet', icon: 'phone-portrait-outline' },
  ];

  const handleSubmit = async () => {
    setError('');

    if (!selectedMethod) {
      setError('Please select a payment method');
      return;
    }

    if (totalPayment <= 0) {
      setError('Payment amount must be greater than 0');
      return;
    }

    setSubmitting(true);

    try {
      const description = paymentAmount === 'current'
        ? `Payment for current due RM ${currentDue.toFixed(2)}`
        : `Custom payment RM ${totalPayment.toFixed(2)}`;

      const response = await paymentAPI.create(totalPayment, selectedMethod, description);

      if (response.code === 200) {
        // If payment URL exists, open it
        if (response.data.paymentUrl) {
          const canOpen = await Linking.canOpenURL(response.data.paymentUrl);
          if (canOpen) {
            await Linking.openURL(response.data.paymentUrl);
          } else {
            setError('Cannot open payment link');
          }
        } else {
          // If no payment URL, navigate to Home
          navigation.replace('Home');
        }
      } else {
        setError(response.message || 'Failed to create payment, please try again later');
      }
    } catch (err) {
      setError(err.message || 'Failed to create payment, please try again later');
      console.error('Create payment error:', err);
    } finally {
      setSubmitting(false);
    }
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Make Payment</Text>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Payment Amount Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Amount</Text>

          <TouchableOpacity
            style={[
              styles.amountOption,
              paymentAmount === 'current' && styles.amountOptionSelected,
            ]}
            onPress={() => setPaymentAmount('current')}
          >
            <Text style={styles.amountOptionLabel}>Current Due</Text>
            <Text style={styles.amountOptionValue}>RM {currentDue.toFixed(2)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.amountOption,
              paymentAmount === 'custom' && styles.amountOptionSelected,
            ]}
            onPress={() => setPaymentAmount('custom')}
          >
            <Text style={styles.amountOptionLabel}>Custom</Text>
          </TouchableOpacity>

          {paymentAmount === 'custom' && (
            <TextInput
              style={styles.customInput}
              placeholder="Enter amount"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={customAmount}
              onChangeText={setCustomAmount}
            />
          )}

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total Payment</Text>
            <Text style={styles.totalAmount}>RM {totalPayment.toFixed(2)}</Text>
          </View>
        </View>

        {/* Payment Method Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Method</Text>

          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodOption,
                selectedMethod === method.id && styles.methodOptionSelected,
              ]}
              onPress={() => setSelectedMethod(method.id)}
            >
              <View style={styles.methodLeft}>
                <View style={styles.methodIcon}>
                  <Ionicons name={method.icon} size={20} color="#6B7280" />
                </View>
                <Text style={styles.methodName}>{method.name}</Text>
              </View>
              <View
                style={[
                  styles.radioButton,
                  selectedMethod === method.id && styles.radioButtonSelected,
                ]}
              >
                {selectedMethod === method.id && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Continue Payment Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            (!selectedMethod || totalPayment <= 0 || submitting) && styles.continueButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!selectedMethod || totalPayment <= 0 || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueButtonText}>Continue Payment</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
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
    paddingBottom: 40,
  },
  backButton: {
    padding: 24,
    paddingBottom: 8,
  },
  backText: {
    fontSize: 14,
    color: '#374151',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 24,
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
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  amountOption: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  amountOptionSelected: {
    backgroundColor: '#DBEAFE',
    borderColor: '#60A5FA',
  },
  amountOptionLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  amountOptionValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  customInput: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    marginBottom: 16,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#60A5FA',
  },
  methodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  methodOptionSelected: {
    borderColor: '#60A5FA',
    backgroundColor: '#DBEAFE',
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: '#60A5FA',
    backgroundColor: '#60A5FA',
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  continueButton: {
    backgroundColor: '#1F2937',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 24,
  },
  continueButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
