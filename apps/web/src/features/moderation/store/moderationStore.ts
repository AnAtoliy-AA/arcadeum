import { create } from 'zustand';
import type { ReportTarget } from '../types';
import type { ChatRestriction } from '../lib/reportErrors';

interface ModerationState {
  /** Users the current user has blocked; their chat is hidden client-side. */
  blockedIds: string[];
  blockedLoaded: boolean;
  /** Target of the open report dialog, or null when closed. */
  reportTarget: ReportTarget | null;
  /** Last refusal of a game chat message (mute or word filter). */
  chatRestriction: ChatRestriction | null;
  setChatRestriction: (r: ChatRestriction | null) => void;
  setBlockedIds: (ids: string[]) => void;
  addBlocked: (id: string) => void;
  removeBlocked: (id: string) => void;
  openReport: (target: ReportTarget) => void;
  closeReport: () => void;
  reset: () => void;
}

const initial = {
  blockedIds: [] as string[],
  blockedLoaded: false,
  reportTarget: null as ReportTarget | null,
  chatRestriction: null as ChatRestriction | null,
};

export const useModerationStore = create<ModerationState>((set) => ({
  ...initial,
  setBlockedIds: (ids) => set({ blockedIds: ids, blockedLoaded: true }),
  addBlocked: (id) =>
    set((s) =>
      s.blockedIds.includes(id) ? s : { blockedIds: [...s.blockedIds, id] },
    ),
  removeBlocked: (id) =>
    set((s) => ({ blockedIds: s.blockedIds.filter((b) => b !== id) })),
  setChatRestriction: (r) => set({ chatRestriction: r }),
  openReport: (target) => set({ reportTarget: target }),
  closeReport: () => set({ reportTarget: null }),
  reset: () => set(initial),
}));

/** Selector helper: is this sender blocked by the current user? */
export const selectIsBlocked =
  (id: string | null | undefined) =>
  (s: ModerationState): boolean =>
    !!id && s.blockedIds.includes(id);
