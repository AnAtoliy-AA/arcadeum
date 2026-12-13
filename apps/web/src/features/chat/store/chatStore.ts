import { create } from 'zustand';
import { ChatMessage } from '../api';
import type { ChatRestriction } from '@/features/moderation/lib/reportErrors';

interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  /** Set when the server refused the last message (mute, block, filter). */
  restriction: ChatRestriction | null;

  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  /** Record a refusal and drop optimistic messages that never got saved. */
  rejectPending: (restriction: ChatRestriction) => void;
  clearRestriction: () => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  loading: false,
  error: null,
  restriction: null,

  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => {
      if (message.tempId) {
        const optimisticIndex = state.messages.findIndex(
          (m) => m.tempId === message.tempId || m.id === message.tempId,
        );

        if (optimisticIndex !== -1) {
          const newMessages = [...state.messages];
          newMessages[optimisticIndex] = message;
          return { messages: newMessages };
        }
      }

      if (state.messages.some((m) => m.id === message.id)) {
        return state;
      }

      return { messages: [...state.messages, message] };
    }),
  setLoading: (loading) => set({ loading }),
  rejectPending: (restriction) =>
    set((state) => ({
      restriction,
      messages: state.messages.filter((m) => !m.id.startsWith('temp-')),
    })),
  clearRestriction: () => set({ restriction: null }),
  reset: () =>
    set({
      messages: [],
      error: null,
      restriction: null,
    }),
}));
