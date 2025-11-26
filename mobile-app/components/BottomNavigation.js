import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
          color={currentRoute === 'PaymentHistory' ? '#60A5FA' : '#6B7280'}
        />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('Home')}
      >
        <View
          style={[
            styles.homeIconContainer,
            currentRoute === 'Home' && styles.homeIconContainerActive,
          ]}
        >
          <Ionicons
            name="home"
            size={24}
            color={currentRoute === 'Home' ? '#fff' : '#6B7280'}
          />
        </View>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => navigation.navigate('Profile')}
      >
        <View
          style={[
            styles.profileIconContainer,
            currentRoute === 'Profile' && styles.profileIconContainerActive,
          ]}
        >
          <Ionicons
            name="person"
            size={24}
            color={currentRoute === 'Profile' ? '#fff' : '#6B7280'}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  iconButton: {
    padding: 8,
  },
  homeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeIconContainerActive: {
    backgroundColor: '#60A5FA',
  },
  profileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIconContainerActive: {
    backgroundColor: '#60A5FA',
  },
});

