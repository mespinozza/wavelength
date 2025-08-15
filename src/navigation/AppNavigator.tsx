import React, { memo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useFeatureGate } from '../services/featureGateService';
import { usePlayerStore } from '../store/playerStore';
import FloatingPlayer from '../components/FloatingPlayer';

// Auth Screens
import AuthScreen from '../screens/AuthScreen';
import SignUpScreen from '../screens/SignUpScreen';

// Main App Screens
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import LibraryScreen from '../screens/LibraryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PremiumScreen from '../screens/PremiumScreen';
import PlayerScreen from '../screens/PlayerScreen';
import PlaylistScreen from '../screens/PlaylistScreen';
import MixScreen from '../screens/MixScreen';

// Settings & Account Screens
import SettingsScreen from '../screens/SettingsScreen';
import AccountScreen from '../screens/AccountScreen';
import UpgradeScreen from '../screens/UpgradeScreen';

export type RootStackParamList = {
  Auth: undefined;
  SignUp: undefined;
  Main: undefined;
  Player: undefined;
  Playlist: { 
    playlistId: string; 
    playlistName: string; 
    playlistDescription?: string; 
    tracks?: any[]; 
    coverUrl?: string; 
  };
  Mix: { mixId?: string };
  Settings: undefined;
  Account: undefined;
  Upgrade: { feature?: string };
};

export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Library: undefined;
  Profile: undefined;
  Premium?: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabsWithPlayer = memo(() => {
  const { currentTrack } = usePlayerStore();
  
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }} edges={['bottom']}>
      <MainTabs />
      {currentTrack && <FloatingPlayer />}
    </SafeAreaView>
  );
});

MainTabsWithPlayer.displayName = 'MainTabsWithPlayer';

const MainTabs = memo(() => {
  const { accountType } = useFeatureGate();
  const isFreeUser = accountType === 'free';
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Explore') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Library') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Premium') {
            iconName = focused ? 'diamond' : 'diamond-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          backgroundColor: '#000',
          borderTopColor: '#333',
          paddingBottom: 8,
          height: 60,
        },
        headerShown: false, // Remove all header titles
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen 
        name="Explore" 
        component={SearchScreen}
        options={{ title: 'Explore' }}
      />
      <Tab.Screen 
        name="Library" 
        component={LibraryScreen}
        options={{ title: 'Library' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      {isFreeUser && (
        <Tab.Screen 
          name="Premium" 
          component={PremiumScreen}
          options={{ 
            title: 'Premium',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons 
                name={focused ? 'diamond' : 'diamond-outline'} 
                size={size} 
                color={focused ? '#FFD700' : '#888'} 
              />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
});

MainTabs.displayName = 'MainTabs';

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    // You can return a loading screen here
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#000',
          },
          headerTintColor: '#fff',
          cardStyle: { backgroundColor: '#000' },
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen 
              name="Main" 
              component={MainTabsWithPlayer}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Player" 
              component={PlayerScreen}
              options={{ 
                headerShown: false,
                presentation: 'modal',
                gestureEnabled: true,
              }}
            />
            <Stack.Screen 
              name="Playlist" 
              component={PlaylistScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Mix" 
              component={MixScreen}
              options={{ title: 'Mix Session' }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
            <Stack.Screen 
              name="Account" 
              component={AccountScreen}
              options={{ title: 'Account' }}
            />
            <Stack.Screen 
              name="Upgrade" 
              component={UpgradeScreen}
              options={{ title: 'Upgrade to Premium' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen 
              name="Auth" 
              component={AuthScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="SignUp" 
              component={SignUpScreen}
              options={{ title: 'Sign Up' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
