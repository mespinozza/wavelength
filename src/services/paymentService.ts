import { initStripe, StripeProvider } from '@stripe/stripe-react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { PRICING } from '../types';

// Initialize Stripe
export const initializeStripe = async () => {
  await initStripe({
    publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key',
    merchantIdentifier: 'merchant.com.wavelength.app',
    urlScheme: 'wavelength',
  });
};

export class PaymentService {
  private static baseUrl = process.env.EXPO_PUBLIC_API_URL || 'https://your-backend.com/api';

  // Create checkout session for premium subscription
  static async createCheckoutSession(
    customerId: string, 
    priceId: string, 
    discountVerified: boolean = false
  ): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId,
          priceId,
          discountVerified,
          successUrl: 'wavelength://payment-success',
          cancelUrl: 'wavelength://payment-cancel',
        }),
      });

      const { url } = await response.json();
      return url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  }

  // Open Stripe checkout in browser
  static async openCheckout(checkoutUrl: string): Promise<void> {
    try {
      const result = await WebBrowser.openBrowserAsync(checkoutUrl, {
        dismissButtonStyle: 'close',
        readerMode: false,
        controlsColor: '#6366f1',
      });

      if (result.type === 'opened') {
        // Handle the redirect back to app
        this.handlePaymentRedirect();
      }
    } catch (error) {
      console.error('Error opening checkout:', error);
      throw error;
    }
  }

  // Handle payment redirect
  private static handlePaymentRedirect(): void {
    const subscription = Linking.addEventListener('url', (event) => {
      const url = event.url;
      
      if (url.includes('payment-success')) {
        // Handle successful payment
        console.log('Payment successful');
        // You can dispatch an action to update the user's account status
      } else if (url.includes('payment-cancel')) {
        // Handle cancelled payment
        console.log('Payment cancelled');
      }
      
      subscription?.remove();
    });
  }

  // Calculate pricing
  static getPricing(accountType: 'premium' | 'discounted'): number {
    const basePrice = PRICING.premium.basePrice;
    
    if (accountType === 'discounted') {
      return basePrice * (1 - PRICING.discount.percentage / 100);
    }
    
    return basePrice;
  }

  // Format price for display
  static formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: PRICING.premium.currency,
    }).format(amount);
  }
}

// ID.me verification service
export class VerificationService {
  private static baseUrl = process.env.EXPO_PUBLIC_API_URL || 'https://your-backend.com/api';

  // Start ID.me verification flow
  static async startVerification(userId: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/start-verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          redirectUrl: 'wavelength://verification-complete',
        }),
      });

      const { verificationUrl } = await response.json();
      return verificationUrl;
    } catch (error) {
      console.error('Error starting verification:', error);
      throw error;
    }
  }

  // Open ID.me verification in browser
  static async openVerification(verificationUrl: string): Promise<void> {
    try {
      const result = await WebBrowser.openBrowserAsync(verificationUrl, {
        dismissButtonStyle: 'close',
        readerMode: false,
        controlsColor: '#6366f1',
      });

      if (result.type === 'opened') {
        this.handleVerificationRedirect();
      }
    } catch (error) {
      console.error('Error opening verification:', error);
      throw error;
    }
  }

  // Handle verification redirect
  private static handleVerificationRedirect(): void {
    const subscription = Linking.addEventListener('url', (event) => {
      const url = event.url;
      
      if (url.includes('verification-complete')) {
        // Parse the verification result from URL parameters
        const urlParams = new URLSearchParams(url.split('?')[1]);
        const success = urlParams.get('success') === 'true';
        
        if (success) {
          console.log('Verification successful');
          // Update user's discountVerified status
        } else {
          console.log('Verification failed');
        }
      }
      
      subscription?.remove();
    });
  }
}
