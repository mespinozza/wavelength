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
  signInWithCredential,
  sendEmailVerification,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  confirmationResult: ConfirmationResult | null;
  
  // Actions
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, handle: string) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  signInWithApple: (identityToken: string, nonce: string) => Promise<void>;
  signInWithPhone: (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier) => Promise<ConfirmationResult>;
  verifyPhoneCode: (code: string) => Promise<void>;
  sendEmailVerification: () => Promise<void>;
  resendEmailVerification: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  initializeAuth: () => void;
  upgradeAccount: (accountType: 'premium' | 'discounted') => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  emailVerified: false,
  phoneVerified: false,
  confirmationResult: null,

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
      
      // Send email verification
      await sendEmailVerification(userCredential.user);
      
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
        emailVerified: userCredential.user.emailVerified,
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

  signInWithPhone: async (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier) => {
    try {
      set({ isLoading: true });
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
      set({ confirmationResult, isLoading: false });
      return confirmationResult;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  verifyPhoneCode: async (code: string) => {
    try {
      const { confirmationResult } = get();
      if (!confirmationResult) throw new Error('No confirmation result found');
      
      set({ isLoading: true });
      const userCredential = await confirmationResult.confirm(code);
      
      // Check if user exists in Firestore, create if not
      const userDoc = await getDoc(doc(firestore, 'users', userCredential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        set({ 
          user: userData, 
          isAuthenticated: true,
          phoneVerified: true,
          confirmationResult: null,
          isLoading: false 
        });
      } else {
        // Create new user from phone auth
        const newUser: User = {
          uid: userCredential.user.uid,
          handle: userCredential.user.phoneNumber?.replace(/[^0-9]/g, '') || 'user',
          email: '',
          phoneNumber: userCredential.user.phoneNumber || undefined,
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
          phoneVerified: true,
          confirmationResult: null,
          isLoading: false 
        });
      }
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  sendEmailVerification: async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('No user logged in');
      await sendEmailVerification(currentUser);
    } catch (error) {
      throw error;
    }
  },

  resendEmailVerification: async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('No user logged in');
      await sendEmailVerification(currentUser);
    } catch (error) {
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
    console.log('🔥 initializeAuth - Setting up auth state listener');
    onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      console.log('🔥 Auth state changed - firebaseUser:', firebaseUser?.uid || 'null');
      if (firebaseUser) {
        try {
          console.log('🔥 Fetching user data from Firestore');
          const userDoc = await getDoc(doc(firestore, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            console.log('🔥 User data found:', userData.handle);
            set({ 
              user: userData, 
              isAuthenticated: true, 
              emailVerified: firebaseUser.emailVerified,
              phoneVerified: !!firebaseUser.phoneNumber,
              isLoading: false 
            });
          } else {
            console.log('🔥 No user document found - creating one');
            // Create missing user document
            const newUser: User = {
              uid: firebaseUser.uid,
              handle: firebaseUser.email?.split('@')[0] || 'user',
              email: firebaseUser.email || '',
              profileColor: '#6366f1',
              visibility: 'public',
              accountType: 'free',
              discountVerified: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            
            // Add optional fields only if they exist
            if (firebaseUser.displayName) {
              newUser.displayName = firebaseUser.displayName;
            }
            if (firebaseUser.photoURL) {
              newUser.profileImageUrl = firebaseUser.photoURL;
            }
            
            await setDoc(doc(firestore, 'users', firebaseUser.uid), newUser);
            console.log('🔥 User document created:', newUser.handle);
            set({ 
              user: newUser, 
              isAuthenticated: true, 
              isLoading: false 
            });
          }
        } catch (error) {
          console.error('🔥 Error fetching user data:', error);
          set({ isLoading: false });
        }
      } else {
        console.log('🔥 No Firebase user - setting unauthenticated state');
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false 
        });
      }
    });
  },
}));
