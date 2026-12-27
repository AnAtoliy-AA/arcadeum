'use client';

import { type ReactNode, useMemo } from 'react';
import { LanguageContext } from './LanguageContext';
import { useLanguage } from './useLanguage';
import { mergeScopeMessages } from './scope';
import type { TranslationBundle } from './types';

/** Client half of `RouteMessages`: merges route messages into the context. */
export function MessagesScope({
  messages,
  children,
}: {
  messages: TranslationBundle;
  children: ReactNode;
}) {
  const parent = useLanguage();
  const value = useMemo(
    () => ({
      ...parent,
      messages: mergeScopeMessages(parent.messages, messages),
    }),
    [parent, messages],
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
