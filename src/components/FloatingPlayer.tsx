import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayerStore } from '../store/playerStore';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

interface FloatingPlayerProps {
  onExpand?: () => void;
}

const FloatingPlayer: React.FC<FloatingPlayerProps> = ({ onExpand }) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    currentTrack,
    isPlaying,
    position,
    play,
    pause,
    nextTrack,
    queue,
  } = usePlayerStore();

  const [dragY] = useState(new Animated.Value(0));
  const [slideUpAnim] = useState(new Animated.Value(100)); // Start below screen
  const [fadeAnim] = useState(new Animated.Value(0)); // Start transparent

  // Reset position when returning from full player
  useFocusEffect(() => {
    // Reset drag position when screen gains focus
    Animated.spring(dragY, {
      toValue: 0,
      useNativeDriver: false,
    }).start();
  });

  // Animate in when track starts
  useEffect(() => {
    if (currentTrack) {
      // Reset position and show player
      dragY.setValue(0);
      slideUpAnim.setValue(100);
      fadeAnim.setValue(0);
      
      // Slide up and fade in animation
      Animated.parallel([
        Animated.spring(slideUpAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: false,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      // Slide down and fade out animation
      Animated.parallel([
        Animated.timing(slideUpAnim, {
          toValue: 100,
          duration: 250,
          useNativeDriver: false,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [currentTrack, slideUpAnim, fadeAnim, dragY]);

  if (!currentTrack) {
    return null;
  }

  const handlePlayPause = async () => {
    if (isPlaying) {
      await pause();
    } else {
      await play();
    }
  };

  const handleExpand = () => {
    if (onExpand) {
      onExpand();
    } else {
      // Navigate to full-screen player
      navigation.navigate('Player' as never);
    }
  };

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationY: dragY } }],
    { useNativeDriver: false }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      const { translationY } = event.nativeEvent;
      
      if (translationY < -50) {
        // Swipe up to expand
        handleExpand();
      } else if (translationY > 50) {
        // Swipe down to minimize (you can add logic here)
        // For now, just reset position
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: false,
        }).start();
      } else {
        // Reset position
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: false,
        }).start();
      }
    }
  };

  return (
    <PanGestureHandler
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onHandlerStateChange}
    >
      <Animated.View 
        style={[
          styles.container,
          {
            bottom: 60 + insets.bottom, // Tab bar height + safe area
            opacity: fadeAnim,
            transform: [
              { translateY: Animated.add(dragY, slideUpAnim) }
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#1a1a1a', '#2a2a2a']}
          style={styles.gradient}
        >
          {/* Drag Indicator */}
          <View style={styles.dragIndicator} />

          <TouchableOpacity 
            style={styles.content}
            onPress={handleExpand}
            activeOpacity={0.8}
          >
            {/* Track Info */}
            <View style={styles.trackInfo}>
              {currentTrack.artworkUrl ? (
                <Image 
                  source={{ uri: currentTrack.artworkUrl }} 
                  style={styles.artwork}
                />
              ) : (
                <View style={styles.placeholderArtwork}>
                  <Ionicons name="musical-notes" size={20} color="#888" />
                </View>
              )}
              
              <View style={styles.textInfo}>
                <Text style={styles.title} numberOfLines={1}>
                  {currentTrack.title}
                </Text>
                <Text style={styles.artist} numberOfLines={1}>
                  {currentTrack.artist}
                </Text>
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={handlePlayPause}
              >
                <Ionicons 
                  name={isPlaying ? 'pause' : 'play'} 
                  size={24} 
                  color="#fff" 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={async () => await nextTrack()}
                disabled={queue.length <= 1}
              >
                <Ionicons 
                  name="play-skip-forward" 
                  size={20} 
                  color={queue.length > 1 ? "#fff" : "#666"} 
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progress, 
                  { 
                    width: currentTrack?.duration 
                      ? `${(position / currentTrack.duration) * 100}%` 
                      : '0%' 
                  }
                ]} 
              />
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    zIndex: 1000,
  },
  gradient: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    marginHorizontal: 8,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#666',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  trackInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  artwork: {
    width: 40,
    height: 40,
    borderRadius: 6,
    marginRight: 12,
  },
  placeholderArtwork: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textInfo: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
    color: '#888',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  progressBar: {
    height: 2,
    backgroundColor: '#333',
    borderRadius: 1,
  },
  progress: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 1,
  },
});

export default FloatingPlayer;
