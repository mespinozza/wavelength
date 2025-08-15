import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StripeProvider } from '@stripe/stripe-react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from './src/store/authStore';
import { usePlayerStore } from './src/store/playerStore';
import { initializeStripe } from './src/services/paymentService';
import * as Notifications from 'expo-notifications';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const initializeAudio = usePlayerStore((state) => state.initializeAudio);

  useEffect(() => {
    const initializeApp = async () => {
      // Initialize authentication state
      initializeAuth();
      
      // Request notification permissions for media controls
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('⚠️ Notification permissions not granted - media controls may not work');
      }
      
      // Initialize audio system
      await initializeAudio().catch(console.error);
      
      // Initialize Stripe
      await initializeStripe().catch(console.error);
    };

    initializeApp();
  }, [initializeAuth, initializeAudio]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StripeProvider
          publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key'}
          merchantIdentifier="merchant.com.wavelength.app"
          urlScheme="wavelength"
        >
          <AppNavigator />
          <StatusBar style="light" backgroundColor="#000" />
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
