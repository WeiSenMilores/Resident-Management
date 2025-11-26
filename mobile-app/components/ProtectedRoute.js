import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, navigation }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B7280" />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    // 在 React Native 中，我们需要使用 navigation 来跳转
    if (navigation) {
      navigation.replace('Login');
    }
    return null;
  }

  return children;
}

const styles = StyleSheet.create({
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
});

