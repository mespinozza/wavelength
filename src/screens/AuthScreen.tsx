import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Haptics from 'expo-haptics';
import * as Crypto from 'expo-crypto';
import * as AuthSession from 'expo-auth-session';

type AuthScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Auth'>;

const AuthScreen = () => {
  const navigation = useNavigation<AuthScreenNavigationProp>();
  const { signIn, signUp, signInWithGoogle, signInWithApple } = useAuthStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);
  const [slideAnimation] = useState(new Animated.Value(0));

  const toggleMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const toValue = isSignUp ? 0 : 1;
    Animated.timing(slideAnimation, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setIsSignUp(!isSignUp);
    // Clear form when switching
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setHandle('');
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (isSignUp) {
      if (!handle || handle.length < 3) {
        Alert.alert('Error', 'Handle must be at least 3 characters');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
    }

    try {
      setLoading(true);
      if (isSignUp) {
        await signUp(email, password, handle);
        Alert.alert('Success', 'Account created successfully!');
      } else {
        await signIn(email, password);
        Alert.alert('Success', 'Welcome back!');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      let errorMessage = 'An unexpected error occurred';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'An account with this email already exists';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert(isSignUp ? 'Sign Up Failed' : 'Sign In Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(true);
      
      if (!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID === 'your_google_web_client_id_here') {
        Alert.alert(
          'Configuration Missing',
          'Google Web Client ID is not configured. Please add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to your .env file.\n\nFor now, you can use email/password authentication.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Simplified demo for Expo Go - just show the concept
      Alert.alert(
        'Google Sign In Demo',
        'Google Sign In would open here!\n\nIn a production app, this would:\n1. Open Google OAuth in browser\n2. Handle the redirect\n3. Exchange code for tokens\n4. Create Firebase account\n\nFor now, you can use email/password authentication.',
        [
          {
            text: 'Test Browser Flow',
            onPress: async () => {
              const authUrl = `https://accounts.google.com/oauth/authorize?` +
                `client_id=${process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID}&` +
                `redirect_uri=https://auth.expo.io/@mannyespinoza/wavelength&` +
                `response_type=code&` +
                `scope=openid%20profile%20email`;
              
              await WebBrowser.openBrowserAsync(authUrl);
            }
          },
          { text: 'OK' }
        ]
      );
    } catch (error: any) {
      console.error('Google Sign In Error:', error);
      Alert.alert('Error', 'Failed to initialize Google Sign In');
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      if (Platform.OS === 'ios') {
        const isAvailable = await AppleAuthentication.isAvailableAsync();
        if (isAvailable) {
          setLoading(true);
          
          const credential = await AppleAuthentication.signInAsync({
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });
          
          // For Expo Go, we can't use Firebase Auth directly with Apple Sign In
          // because of bundle ID mismatch. Show demo instead.
          Alert.alert(
            'Apple Sign In Demo',
            `Apple Sign In completed successfully!\n\nReceived:\n• User: ${credential.user}\n• Full Name: ${credential.fullName?.givenName || 'N/A'} ${credential.fullName?.familyName || ''}\n• Email: ${credential.email || 'Private'}\n\nIn a production app, this would create a Firebase account.\n\nFor now, you can use email/password authentication.`,
            [{ text: 'Got it!' }]
          );
        } else {
          Alert.alert('Not Available', 'Apple Sign In is not available on this device');
        }
      } else {
        Alert.alert('Not Available', 'Apple Sign In is only available on iOS devices');
      }
    } catch (error: any) {
      console.error('Apple Sign In Error:', error);
      let errorMessage = 'Failed to sign in with Apple';
      
      if (error.code === 'ERR_CANCELED') {
        errorMessage = 'Sign in was cancelled';
      } else if (error.code === '1001') {
        errorMessage = 'Sign in was cancelled';
      } else if (error.message?.includes('auth/invalid-credential')) {
        Alert.alert(
          'Apple Sign In Demo Mode',
          'Apple Sign In works but cannot connect to Firebase in Expo Go due to bundle ID restrictions.\n\nIn a production build, this would work perfectly!\n\nFor now, please use email/password authentication.',
          [{ text: 'Understood' }]
        );
        return;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Apple Sign In Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Logo and Title */}
          <View style={styles.header}>
            <Ionicons name="radio" size={80} color="#6366f1" />
            <Text style={styles.title}>Wavelength</Text>
            <Text style={styles.subtitle}>Share your vibe</Text>
          </View>

          {/* Mode Toggle Slider */}
          <View style={styles.toggleContainer}>
            <View style={styles.toggleBackground}>
              <Animated.View
                style={[
                  styles.toggleSlider,
                  {
                    transform: [{
                      translateX: slideAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 150],
                      })
                    }]
                  }
                ]}
              />
              <TouchableOpacity
                style={styles.toggleOption}
                onPress={() => isSignUp && toggleMode()}
              >
                <Text style={[styles.toggleText, !isSignUp && styles.toggleTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.toggleOption}
                onPress={() => !isSignUp && toggleMode()}
              >
                <Text style={[styles.toggleText, isSignUp && styles.toggleTextActive]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {isSignUp && (
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="Handle (@username)"
                  placeholderTextColor="#666"
                  value={handle}
                  onChangeText={setHandle}
                  autoCapitalize="none"
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#666"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#666"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {isSignUp && (
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm Password"
                  placeholderTextColor="#666"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>
            )}

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleAuth}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading 
                  ? (isSignUp ? 'Creating Account...' : 'Signing In...') 
                  : (isSignUp ? 'Create Account' : 'Sign In')
                }
              </Text>
            </TouchableOpacity>
          </View>

          {/* Social Login */}
          <View style={styles.socialLogin}>
            <TouchableOpacity 
              style={styles.socialButton}
              onPress={handleGoogleSignIn}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-google" size={20} color="#fff" />
              <Text style={styles.socialButtonText}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.socialButton}
              onPress={handleAppleSignIn}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-apple" size={20} color="#fff" />
              <Text style={styles.socialButtonText}>Continue with Apple</Text>
            </TouchableOpacity>
          </View>

          {/* Terms and Privacy */}
          {isSignUp && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                By signing up, you agree to our{' '}
                <Text style={styles.linkText}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 5,
  },
  toggleContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  toggleBackground: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 25,
    padding: 4,
    position: 'relative',
    width: 300,
  },
  toggleSlider: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 146,
    height: 40,
    backgroundColor: '#6366f1',
    borderRadius: 21,
  },
  toggleOption: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  toggleTextActive: {
    color: '#fff',
  },
  form: {
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 10,
  },
  button: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  socialLogin: {
    marginBottom: 30,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#333',
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  socialButtonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 10,
  },
  footer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  footerText: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AuthScreen;
