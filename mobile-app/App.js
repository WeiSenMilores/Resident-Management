import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './contexts/AuthContext';
import { navigationRef } from './services/navigationRef';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './screens/Login';
import SignUp from './screens/SignUp';
import ForgotPassword from './screens/ForgotPassword';
import Home from './screens/Home';
import Profile from './screens/Profile';
import PaymentHistory from './screens/PaymentHistory';
import MakePayment from './screens/MakePayment';

const Stack = createNativeStackNavigator();

// Create wrapper components for each protected screen
const ProtectedHome = (props) => (
  <ProtectedRoute navigation={props.navigation}>
    <Home {...props} />
  </ProtectedRoute>
);

const ProtectedProfile = (props) => (
  <ProtectedRoute navigation={props.navigation}>
    <Profile {...props} />
  </ProtectedRoute>
);

const ProtectedPaymentHistory = (props) => (
  <ProtectedRoute navigation={props.navigation}>
    <PaymentHistory {...props} />
  </ProtectedRoute>
);

const ProtectedMakePayment = (props) => (
  <ProtectedRoute navigation={props.navigation}>
    <MakePayment {...props} />
  </ProtectedRoute>
);

export default function App() {
  // Ensure uncaught JS errors are printed in the terminal and Metro
  if (global.ErrorUtils && typeof global.ErrorUtils.getGlobalHandler === 'function') {
    const defaultHandler = global.ErrorUtils.getGlobalHandler();
    if (typeof global.ErrorUtils.setGlobalHandler === 'function') {
      global.ErrorUtils.setGlobalHandler((error, isFatal) => {
        // This will show in the Expo/Metro terminal
        console.error('GlobalError', { isFatal, message: error?.message, stack: error?.stack });
        if (typeof defaultHandler === 'function') {
          try { defaultHandler(error, isFatal); } catch (_) { }
        }
      });
    }
  }

  return (
    <AuthProvider>
      <NavigationContainer ref={navigationRef}>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="SignUp" component={SignUp} />
          <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
          <Stack.Screen name="Home" component={ProtectedHome} />
          <Stack.Screen name="Profile" component={ProtectedProfile} />
          <Stack.Screen name="PaymentHistory" component={ProtectedPaymentHistory} />
          <Stack.Screen name="MakePayment" component={ProtectedMakePayment} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
