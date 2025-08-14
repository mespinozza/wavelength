import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  increment,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { firestore } from '../config/firebase';
import { 
  User, 
  Playlist, 
  Mix, 
  MixPreset, 
  Like, 
  Comment, 
  Drop, 
  DropThread 
} from '../types';

export class DatabaseService {
  // User operations
  static async createUser(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<void> {
    const userRef = doc(firestore, 'users', user.uid);
    await setDoc(userRef, {
      ...user,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  static async updateUser(uid: string, updates: Partial<User>): Promise<void> {
    const userRef = doc(firestore, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  static async getUser(uid: string): Promise<User | null> {
    const userRef = doc(firestore, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as User;
    }
    
    return null;
  }

  static async getUserByHandle(handle: string): Promise<User | null> {
    const usersRef = collection(firestore, 'users');
    const q = query(usersRef, where('handle', '==', handle), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as User;
    }
    
    return null;
  }

  // Playlist operations
  static async createPlaylist(playlist: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const playlistsRef = collection(firestore, 'playlists');
    const docRef = await addDoc(playlistsRef, {
      ...playlist,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async updatePlaylist(playlistId: string, updates: Partial<Playlist>): Promise<void> {
    const playlistRef = doc(firestore, 'playlists', playlistId);
    await updateDoc(playlistRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  static async getPlaylist(playlistId: string): Promise<Playlist | null> {
    const playlistRef = doc(firestore, 'playlists', playlistId);
    const playlistSnap = await getDoc(playlistRef);
    
    if (playlistSnap.exists()) {
      const data = playlistSnap.data();
      return {
        id: playlistSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Playlist;
    }
    
    return null;
  }

  static async getUserPlaylists(userId: string): Promise<Playlist[]> {
    const playlistsRef = collection(firestore, 'playlists');
    const q = query(
      playlistsRef, 
      where('ownerId', '==', userId),
      orderBy('updatedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Playlist[];
  }

  static async deletePlaylist(playlistId: string): Promise<void> {
    const playlistRef = doc(firestore, 'playlists', playlistId);
    await deleteDoc(playlistRef);
  }

  // Mix operations
  static async createMix(mix: Omit<Mix, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const mixesRef = collection(firestore, 'mixes');
    const docRef = await addDoc(mixesRef, {
      ...mix,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async updateMix(mixId: string, updates: Partial<Mix>): Promise<void> {
    const mixRef = doc(firestore, 'mixes', mixId);
    await updateDoc(mixRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  static async getMix(mixId: string): Promise<Mix | null> {
    const mixRef = doc(firestore, 'mixes', mixId);
    const mixSnap = await getDoc(mixRef);
    
    if (mixSnap.exists()) {
      const data = mixSnap.data();
      return {
        id: mixSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        queue: data.queue?.map((item: any) => ({
          ...item,
          addedAt: item.addedAt?.toDate() || new Date(),
        })) || [],
        nowPlaying: data.nowPlaying ? {
          ...data.nowPlaying,
          startedAt: data.nowPlaying.startedAt?.toDate() || new Date(),
        } : undefined,
      } as Mix;
    }
    
    return null;
  }

  static async getMixByInviteCode(inviteCode: string): Promise<Mix | null> {
    const mixesRef = collection(firestore, 'mixes');
    const q = query(mixesRef, where('inviteCode', '==', inviteCode), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        queue: data.queue?.map((item: any) => ({
          ...item,
          addedAt: item.addedAt?.toDate() || new Date(),
        })) || [],
        nowPlaying: data.nowPlaying ? {
          ...data.nowPlaying,
          startedAt: data.nowPlaying.startedAt?.toDate() || new Date(),
        } : undefined,
      } as Mix;
    }
    
    return null;
  }

  static listenToMix(mixId: string, callback: (mix: Mix | null) => void): () => void {
    const mixRef = doc(firestore, 'mixes', mixId);
    return onSnapshot(mixRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        const mix: Mix = {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          queue: data.queue?.map((item: any) => ({
            ...item,
            addedAt: item.addedAt?.toDate() || new Date(),
          })) || [],
          nowPlaying: data.nowPlaying ? {
            ...data.nowPlaying,
            startedAt: data.nowPlaying.startedAt?.toDate() || new Date(),
          } : undefined,
        } as Mix;
        callback(mix);
      } else {
        callback(null);
      }
    });
  }

  // Mix Preset operations
  static async createMixPreset(preset: Omit<MixPreset, 'id' | 'createdAt'>): Promise<string> {
    const presetsRef = collection(firestore, 'presets');
    const docRef = await addDoc(presetsRef, {
      ...preset,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async getUserMixPresets(userId: string): Promise<MixPreset[]> {
    const presetsRef = collection(firestore, 'presets');
    const q = query(
      presetsRef, 
      where('ownerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as MixPreset[];
  }

  static async deleteMixPreset(presetId: string): Promise<void> {
    const presetRef = doc(firestore, 'presets', presetId);
    await deleteDoc(presetRef);
  }

  // Like operations
  static async toggleLike(userId: string, entityType: 'song' | 'playlist' | 'artist', entityId: string): Promise<boolean> {
    const likesRef = collection(firestore, 'likes');
    const q = query(
      likesRef,
      where('userId', '==', userId),
      where('entityType', '==', entityType),
      where('entityId', '==', entityId),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      // Create like
      await addDoc(likesRef, {
        userId,
        entityType,
        entityId,
        createdAt: serverTimestamp(),
      });
      return true;
    } else {
      // Remove like
      await deleteDoc(querySnapshot.docs[0].ref);
      return false;
    }
  }

  static async getLikeCount(entityType: 'song' | 'playlist' | 'artist', entityId: string): Promise<number> {
    const likesRef = collection(firestore, 'likes');
    const q = query(
      likesRef,
      where('entityType', '==', entityType),
      where('entityId', '==', entityId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.size;
  }

  // Comment operations
  static async createComment(comment: Omit<Comment, 'id' | 'createdAt'>): Promise<string> {
    const commentsRef = collection(firestore, 'comments');
    const docRef = await addDoc(commentsRef, {
      ...comment,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async getTrackComments(trackId: string): Promise<Comment[]> {
    const commentsRef = collection(firestore, 'comments');
    const q = query(
      commentsRef,
      where('trackId', '==', trackId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as Comment[];
  }

  // Drop operations
  static async createDrop(drop: Omit<Drop, 'id' | 'createdAt'>): Promise<string> {
    const dropsRef = collection(firestore, 'drops');
    const docRef = await addDoc(dropsRef, {
      ...drop,
      createdAt: serverTimestamp(),
    });

    // Update drop thread activity
    const threadRef = doc(firestore, 'dropThreads', drop.threadId);
    await updateDoc(threadRef, {
      lastActivityAt: serverTimestamp(),
      dropCount: increment(1),
    });

    return docRef.id;
  }

  static async getDropThread(userIdA: string, userIdB: string): Promise<DropThread | null> {
    const threadsRef = collection(firestore, 'dropThreads');
    const q1 = query(
      threadsRef,
      where('userIdA', '==', userIdA),
      where('userIdB', '==', userIdB),
      limit(1)
    );
    const q2 = query(
      threadsRef,
      where('userIdA', '==', userIdB),
      where('userIdB', '==', userIdA),
      limit(1)
    );

    const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
    
    if (!snapshot1.empty) {
      const doc = snapshot1.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        lastActivityAt: data.lastActivityAt?.toDate() || new Date(),
      } as DropThread;
    }
    
    if (!snapshot2.empty) {
      const doc = snapshot2.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        lastActivityAt: data.lastActivityAt?.toDate() || new Date(),
      } as DropThread;
    }

    return null;
  }

  static async createDropThread(userIdA: string, userIdB: string): Promise<string> {
    const threadsRef = collection(firestore, 'dropThreads');
    const docRef = await addDoc(threadsRef, {
      userIdA,
      userIdB,
      lastActivityAt: serverTimestamp(),
      dropCount: 0,
    });
    return docRef.id;
  }

  static async getThreadDrops(threadId: string): Promise<Drop[]> {
    const dropsRef = collection(firestore, 'drops');
    const q = query(
      dropsRef,
      where('threadId', '==', threadId),
      orderBy('createdAt', 'desc'),
      limit(200) // Limit as per roadmap
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as Drop[];
  }

  // Analytics helpers
  static async updateUsageStats(userId: string, action: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const statsRef = doc(firestore, 'analytics', `${userId}_${today}`);
    
    await updateDoc(statsRef, {
      [`${action}Count`]: increment(1),
      lastUpdate: serverTimestamp(),
    }).catch(async () => {
      // Document doesn't exist, create it
      await setDoc(statsRef, {
        userId,
        date: today,
        [`${action}Count`]: 1,
        lastUpdate: serverTimestamp(),
      });
    });
  }

  // Batch operations
  static async batchWrite(operations: Array<{
    type: 'create' | 'update' | 'delete';
    collection: string;
    id?: string;
    data?: any;
  }>): Promise<void> {
    const batch = writeBatch(firestore);
    
    operations.forEach(operation => {
      const docRef = operation.id 
        ? doc(firestore, operation.collection, operation.id)
        : doc(collection(firestore, operation.collection));
        
      switch (operation.type) {
        case 'create':
          batch.set(docRef, {
            ...operation.data,
            createdAt: serverTimestamp(),
          });
          break;
        case 'update':
          batch.update(docRef, {
            ...operation.data,
            updatedAt: serverTimestamp(),
          });
          break;
        case 'delete':
          batch.delete(docRef);
          break;
      }
    });
    
    await batch.commit();
  }
}
