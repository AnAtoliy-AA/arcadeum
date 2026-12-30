import type { ReactNode } from 'react';
import { loadMessages, type Locale } from './index';
import { buildScopeMessages, type RouteScope } from './scope';
import { MessagesScope } from './MessagesScope';

/**
 * Adds the translations a route needs on top of the shell bundle that the
 * root layout serialises. Use it in a segment `layout.tsx` (or a page) whose
 * client components read `games.<id>.*` or `pages.<name>.*`.
 */
export async function RouteMessages({
  locale,
  games,
  pages,
  children,
}: RouteScope & { locale: Locale; children: ReactNode }) {
  const full = await loadMessages(locale);
  const messages = buildScopeMessages(full, { games, pages });
  return <MessagesScope messages={messages}>{children}</MessagesScope>;
}
