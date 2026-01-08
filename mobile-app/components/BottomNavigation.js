import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../styles/theme';

export default function BottomNavigation({ navigation, currentRoute }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('PaymentHistory')}
      >
        <Ionicons
          name="time-outline"
          size={24}
          color={currentRoute === 'PaymentHistory' ? colors.secondary : colors.text.secondary}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Ionicons
          name="home"
          size={24}
          color={currentRoute === 'Home' ? colors.secondary : colors.text.secondary}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('Profile')}
      >
        <Ionicons
          name="person"
          size={24}
          color={currentRoute === 'Profile' ? colors.secondary : colors.text.secondary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.m,
    paddingBottom: 40, // Move up approx 5%
    paddingHorizontal: spacing.xl,
  },
  iconButton: {
    padding: spacing.s,
  },
});

