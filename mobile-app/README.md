# Taman Maintenance Fee Management - React Native App

This is the React Native mobile application for the Taman Maintenance Fee Management System, built with Expo.

## Features

- ✅ Login/Sign Up/Forgot Password screens
- ✅ Home Dashboard with payment status
- ✅ Profile screen with owner information
- ✅ Payment History with transaction list
- ✅ Make Payment screen with multiple payment methods
- ✅ Bottom navigation between main screens

## Getting Started

### Prerequisites

- Node.js installed
- Android Studio (for Android development)
- Expo CLI (installed globally or via npx)

### Installation

1. Navigate to the mobile-app directory:
```bash
cd mobile-app
```

2. Install dependencies (already done):
```bash
npm install
```

### Running the App

#### Option 1: Using Expo Go (Easiest)
1. Install Expo Go app on your Android phone from Play Store
2. Run the development server:
```bash
npm start
```
3. Scan the QR code with Expo Go app

#### Option 2: Using Android Studio
1. Make sure Android Studio is installed with Android SDK
2. Start an Android emulator or connect a physical device
3. Run:
```bash
npm run android
```

#### Option 3: Build APK for Android Studio
1. Generate Android project:
```bash
npx expo prebuild --platform android
```
2. Open Android Studio:
```bash
npx expo run:android
```
Or open the `android` folder in Android Studio manually.

## Project Structure

```
mobile-app/
├── App.js                 # Main app with navigation
├── screens/              # All screen components
│   ├── Login.js
│   ├── SignUp.js
│   ├── ForgotPassword.js
│   ├── Home.js
│   ├── Profile.js
│   ├── PaymentHistory.js
│   └── MakePayment.js
├── components/           # Reusable components
│   └── BottomNavigation.js
└── assets/              # Images and icons
```

## Technologies Used

- React Native
- Expo
- React Navigation
- Expo Vector Icons

## Notes

- The app uses mock data for demonstration purposes
- Connect to your backend API to replace mock data
- All screens are responsive and follow the design from the web prototype

