import { create } from 'zustand';
import {
  declareAge,
  fetchAgeStatus,
  type AgeStatus,
  type BirthYearMonth,
} from '../api';

type LoadState = 'idle' | 'loading' | 'ready' | 'error';

interface AgeStatusState {
  userId: string | null;
  status: AgeStatus | null;
  loadState: LoadState;
  submitting: boolean;
  submitError: boolean;
  /** Load (once per user id) the signed-in user's age status. */
  load: (userId: string) => Promise<void>;
  declare: (dob: BirthYearMonth) => Promise<AgeStatus | null>;
  reset: () => void;
}

/**
 * Signed-in user's age status. Global so the one-time prompt, the
 * registration flow and restricted features read the same answer.
 */
export const useAgeStatusStore = create<AgeStatusState>()((set, get) => ({
  userId: null,
  status: null,
  loadState: 'idle',
  submitting: false,
  submitError: false,

  async load(userId) {
    const current = get();
    if (
      current.userId === userId &&
      (current.loadState === 'loading' || current.loadState === 'ready')
    ) {
      return;
    }
    set({ userId, status: null, loadState: 'loading', submitError: false });
    try {
      const status = await fetchAgeStatus();
      if (get().userId !== userId) return;
      set({ status, loadState: 'ready' });
    } catch {
      if (get().userId !== userId) return;
      set({ loadState: 'error' });
    }
  },

  async declare(dob) {
    set({ submitting: true, submitError: false });
    try {
      const status = await declareAge(dob);
      set({ status, submitting: false, loadState: 'ready' });
      return status;
    } catch {
      set({ submitting: false, submitError: true });
      return null;
    }
  },

  reset() {
    set({
      userId: null,
      status: null,
      loadState: 'idle',
      submitting: false,
      submitError: false,
    });
  },
}));
