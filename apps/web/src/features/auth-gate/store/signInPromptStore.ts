import { create } from 'zustand';

interface SignInPromptState {
  open: boolean;
  /** In-app path (with resume intent) to come back to after sign-in. */
  returnTo: string | null;
  show: (returnTo: string | null) => void;
  hide: () => void;
}

/** Single app-wide "sign in to continue" prompt (host lives in RootModals). */
export const useSignInPromptStore = create<SignInPromptState>((set) => ({
  open: false,
  returnTo: null,
  show: (returnTo) => set({ open: true, returnTo }),
  hide: () => set({ open: false, returnTo: null }),
}));
