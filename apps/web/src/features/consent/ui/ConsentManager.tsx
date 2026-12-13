'use client';

import { useEffect, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useConsentStore } from '../model/consentStore';
import { ConsentBanner } from './ConsentBanner';

// The dialog is only needed after a click, so it stays out of the main chunk.
const ConsentSettingsDialog = dynamic(() => import('./ConsentSettingsDialog'), {
  ssr: false,
});

const noopSubscribe = () => () => {};

/** Embedded widgets live inside other sites' pages: no banner there. */
const EMBED_PATTERN = /\/embed(\/|$)/;

/**
 * Mounted once in the locale layout (never on /stream broadcast routes).
 * The banner is server-rendered in a pending state; a head script hides it
 * before paint when a choice is stored, and the client store removes it
 * after hydration once the stored choice is read. It is fixed-position, so
 * it never shifts layout.
 */
export function ConsentManager() {
  const init = useConsentStore((s) => s.init);
  const ready = useConsentStore((s) => s.ready);
  const undecided = useConsentStore((s) => s.record === null);
  const settingsOpen = useConsentStore((s) => s.settingsOpen);
  const pathname = usePathname();

  // False for the server render and hydration, true afterwards: the first
  // client render must match the server HTML even if another component
  // already initialized the store (streamed hydration).
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    init();
  }, [init]);

  const known = hydrated && ready;

  if (pathname && EMBED_PATTERN.test(pathname)) return null;

  return (
    <>
      {/* Stays mounted under the dialog so focus can return to Customize. */}
      {/* Server-rendered while the choice is unknown, so a first visit
          paints it with the page (see lib/preconsent-script.ts). */}
      {!known || undecided ? <ConsentBanner pending={!known} /> : null}
      {settingsOpen ? <ConsentSettingsDialog /> : null}
    </>
  );
}
