import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../store/authStore';

const { width } = Dimensions.get('window');

interface WelcomeBannerProps {
  onAnimationComplete?: () => void;
}

const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ onAnimationComplete }) => {
  const user = useAuthStore((state) => state.user);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-50)).current;

  // Get display name - prefer first name, fallback to username
  const getDisplayName = () => {
    if (user?.displayName) {
      // Extract first name from display name
      const firstName = user.displayName.split(' ')[0];
      return firstName;
    }
    return user?.handle || 'there';
  };

  useEffect(() => {
    // Start animation sequence
    const showBanner = () => {
      // Fade in and slide down
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: false,
        }),
      ]).start();

      // Wait 3 seconds, then fade out
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: false,
          }),
          Animated.timing(slideAnim, {
            toValue: -30,
            duration: 600,
            useNativeDriver: false,
          }),
        ]).start(() => {
          onAnimationComplete?.();
        });
      }, 3000);
    };

    // Small delay before showing banner
    const timer = setTimeout(showBanner, 300);
    return () => clearTimeout(timer);
  }, [fadeAnim, slideAnim, onAnimationComplete]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.9)', 'rgba(139, 92, 246, 0.9)']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.content}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.nameText}>{getDisplayName()}!</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  gradient: {
    borderRadius: 16,
    shadowColor: '#6366f1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    marginBottom: 4,
  },
  nameText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default WelcomeBanner;
