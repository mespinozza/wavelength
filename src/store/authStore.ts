import { create } from 'zustand';
import { User } from '../types';
import { auth, firestore } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, handle: string) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  signInWithApple: (identityToken: string, nonce: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  initializeAuth: () => void;
  upgradeAccount: (accountType: 'premium' | 'discounted') => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  signIn: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(firestore, 'users', userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        set({ 
          user: userData, 
          isAuthenticated: true, 
          isLoading: false 
        });
      }
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signUp: async (email: string, password: string, handle: string) => {
    try {
      set({ isLoading: true });
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      const newUser: User = {
        uid: userCredential.user.uid,
        handle,
        email,
        profileColor: '#6366f1', // Default indigo color
        visibility: 'public',
        accountType: 'free',
        discountVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(firestore, 'users', newUser.uid), newUser);
      
      set({ 
        user: newUser, 
        isAuthenticated: true, 
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signInWithGoogle: async (idToken: string) => {
    try {
      set({ isLoading: true });
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(firestore, 'users', userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        set({ 
          user: userData, 
          isAuthenticated: true, 
          isLoading: false 
        });
      } else {
        // Create new user profile
        const newUser: User = {
          uid: userCredential.user.uid,
          handle: userCredential.user.email?.split('@')[0] || 'user',
          email: userCredential.user.email || '',
          displayName: userCredential.user.displayName || undefined,
          profileImageUrl: userCredential.user.photoURL || undefined,
          profileColor: '#6366f1',
          visibility: 'public',
          accountType: 'free',
          discountVerified: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(firestore, 'users', newUser.uid), newUser);
        
        set({ 
          user: newUser, 
          isAuthenticated: true, 
          isLoading: false 
        });
      }
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signInWithApple: async (identityToken: string, nonce: string) => {
    try {
      set({ isLoading: true });
      const provider = new OAuthProvider('apple.com');
      const credential = provider.credential({
        idToken: identityToken,
        rawNonce: nonce,
      });
      
      const userCredential = await signInWithCredential(auth, credential);
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(firestore, 'users', userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        set({ 
          user: userData, 
          isAuthenticated: true, 
          isLoading: false 
        });
      } else {
        // Create new user profile
        const newUser: User = {
          uid: userCredential.user.uid,
          handle: userCredential.user.email?.split('@')[0] || 'user',
          email: userCredential.user.email || '',
          displayName: userCredential.user.displayName || undefined,
          profileColor: '#6366f1',
          visibility: 'public',
          accountType: 'free',
          discountVerified: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(firestore, 'users', newUser.uid), newUser);
        
        set({ 
          user: newUser, 
          isAuthenticated: true, 
          isLoading: false 
        });
      }
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signOut: async () => {
    try {
      await firebaseSignOut(auth);
      set({ 
        user: null, 
        isAuthenticated: false, 
        isLoading: false 
      });
    } catch (error) {
      throw error;
    }
  },

  updateUser: async (updates: Partial<User>) => {
    const { user } = get();
    if (!user) return;

    try {
      const updatedUser = { 
        ...user, 
        ...updates, 
        updatedAt: new Date() 
      };
      
      await updateDoc(doc(firestore, 'users', user.uid), updates);
      set({ user: updatedUser });
    } catch (error) {
      throw error;
    }
  },

  upgradeAccount: async (accountType: 'premium' | 'discounted') => {
    const { user, updateUser } = get();
    if (!user) return;

    await updateUser({ 
      accountType,
      subscriptionStatus: 'active'
    });
  },

  initializeAuth: () => {
    onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(firestore, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            set({ 
              user: userData, 
              isAuthenticated: true, 
              isLoading: false 
            });
          } else {
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          set({ isLoading: false });
        }
      } else {
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false 
        });
      }
    });
  },
}));
