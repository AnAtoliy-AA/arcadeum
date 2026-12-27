'use client';

import { createContext } from 'react';
import { Locale, TranslationBundle } from './types';

export type LanguageContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  messages: TranslationBundle;
  isReady: boolean;
  initialLocale?: Locale;
  /** Loads the complete bundle (used when a route scope missed a key). */
  ensureFull?: () => void;
};

export const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);
