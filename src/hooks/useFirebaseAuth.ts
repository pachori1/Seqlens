import { useEffect } from 'react';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { useAuthStore } from '@/stores/authStore';
import type { DNASequence } from '@/types/sequence';
import { generateId } from '@/lib/utils/formatters';

export interface UseFirebaseAuthResult {
  user: User | null;
  isLoading: boolean;
  isSigningIn: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signInWithEmail: (email: string, pass: string) => Promise<User | null>;
  signUpWithEmail: (email: string, pass: string) => Promise<User | null>;
  signOutUser: () => Promise<void>;
  saveSequenceToCloud: (sequence: DNASequence) => Promise<string>;
  loadUserSequencesFromCloud: () => Promise<DNASequence[]>;
  deleteSequenceFromCloud: (sequenceId: string) => Promise<void>;
  clearError: () => void;
}

/**
 * Custom hook for Firebase Authentication and Firestore Cloud Sequence Storage.
 */
export function useFirebaseAuth(): UseFirebaseAuthResult {
  const {
    user,
    isLoading,
    isSigningIn,
    error,
    setUser,
    setLoading,
    setSigningIn,
    setError,
    clearError
  } = useAuthStore();

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(
        auth,
        (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        },
        (authError) => {
          setError(authError.message);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    } catch (err: any) {
      // In environments where Firebase config isn't populated yet
      setLoading(false);
    }
  }, [setUser, setLoading, setError]);

  const signInWithGoogle = async (): Promise<User | null> => {
    if (!auth) throw new Error('Firebase authentication is not configured in this environment.');
    setSigningIn(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      return result.user;
    } catch (err: any) {
      const msg = err?.message || 'Failed to sign in with Google';
      setError(msg);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string): Promise<User | null> => {
    if (!auth) throw new Error('Firebase authentication is not configured in this environment.');
    setSigningIn(true);
    setError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      setUser(result.user);
      return result.user;
    } catch (err: any) {
      const msg = err?.message || 'Failed to sign in with email';
      setError(msg);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string): Promise<User | null> => {
    if (!auth) throw new Error('Firebase authentication is not configured in this environment.');
    setSigningIn(true);
    setError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      setUser(result.user);
      return result.user;
    } catch (err: any) {
      const msg = err?.message || 'Failed to create account';
      setError(msg);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async (): Promise<void> => {
    if (!auth) return;
    setError(null);
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (err: any) {
      const msg = err?.message || 'Failed to sign out';
      setError(msg);
      throw err;
    }
  };

  const saveSequenceToCloud = async (sequence: DNASequence): Promise<string> => {
    if (!auth || !db) throw new Error('Firebase is not configured for cloud storage.');
    const currentUser = auth.currentUser || user;
    if (!currentUser) {
      throw new Error('User must be authenticated to save sequence to cloud.');
    }

    const seqId = sequence.id || generateId();
    const docRef = doc(db, 'users', currentUser.uid, 'sequences', seqId);

    const dataToSave = {
      id: seqId,
      name: sequence.name || 'Untitled Sequence',
      sequence: sequence.sequence || '',
      topology: sequence.topology || 'circular',
      features: sequence.features || [],
      description: sequence.description || '',
      accession: sequence.accession || '',
      source: sequence.source || 'file',
      organism: sequence.organism || '',
      createdAt: sequence.createdAt instanceof Date ? Timestamp.fromDate(sequence.createdAt) : Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    await setDoc(docRef, dataToSave, { merge: true });
    return seqId;
  };

  const loadUserSequencesFromCloud = async (): Promise<DNASequence[]> => {
    if (!auth || !db) return [];
    const currentUser = auth.currentUser || user;
    if (!currentUser) {
      return [];
    }

    const colRef = collection(db, 'users', currentUser.uid, 'sequences');
    const snapshot = await getDocs(colRef);

    const sequences: DNASequence[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      let createdAt = new Date();
      if (data.createdAt?.toDate) {
        createdAt = data.createdAt.toDate();
      } else if (data.createdAt) {
        createdAt = new Date(data.createdAt);
      }

      let updatedAt = new Date();
      if (data.updatedAt?.toDate) {
        updatedAt = data.updatedAt.toDate();
      } else if (data.updatedAt) {
        updatedAt = new Date(data.updatedAt);
      }

      return {
        id: docSnap.id,
        name: data.name || 'Untitled Sequence',
        sequence: data.sequence || '',
        topology: data.topology || 'circular',
        features: data.features || [],
        description: data.description || '',
        accession: data.accession || '',
        source: data.source || 'file',
        organism: data.organism || '',
        createdAt,
        updatedAt
      };
    });

    sequences.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    return sequences;
  };

  const deleteSequenceFromCloud = async (sequenceId: string): Promise<void> => {
    if (!auth || !db) return;
    const currentUser = auth.currentUser || user;
    if (!currentUser) {
      throw new Error('User must be authenticated to delete sequence from cloud.');
    }

    const docRef = doc(db, 'users', currentUser.uid, 'sequences', sequenceId);
    await deleteDoc(docRef);
  };

  return {
    user,
    isLoading,
    isSigningIn,
    error,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOutUser,
    saveSequenceToCloud,
    loadUserSequencesFromCloud,
    deleteSequenceFromCloud,
    clearError
  };
}
