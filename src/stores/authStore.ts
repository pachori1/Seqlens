import { create } from 'zustand';
import type { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isSigningIn: boolean;
  error: string | null;

  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setSigningIn: (signing: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;

  isAuthenticated: () => boolean;
  displayName: () => string;
  photoURL: () => string | null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isSigningIn: false,
  error: null,

  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ isLoading: loading }),
  setSigningIn: (signing) => set({ isSigningIn: signing }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  isAuthenticated: () => get().user !== null,
  displayName: () => {
    const user = get().user;
    return user?.displayName ?? user?.email ?? 'Guest';
  },
  photoURL: () => {
    const user = get().user;
    return user?.photoURL ?? null;
  }
}));
