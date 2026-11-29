'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { selectBannerVisible, useConsentStore } from '../model/consentStore';
import { ConsentBanner } from './ConsentBanner';

// The dialog is only needed after a click, so it stays out of the main chunk.
const ConsentSettingsDialog = dynamic(() => import('./ConsentSettingsDialog'), {
  ssr: false,
});

/** Embedded widgets live inside other sites' pages: no banner there. */
const EMBED_PATTERN = /\/embed(\/|$)/;

/**
 * Mounted once in the locale layout (never on /stream broadcast routes).
 * Renders nothing on the server: the stored choice lives in the browser,
 * and the fixed-position banner appears after hydration without shifting
 * layout.
 */
export function ConsentManager() {
  const init = useConsentStore((s) => s.init);
  const bannerVisible = useConsentStore(selectBannerVisible);
  const settingsOpen = useConsentStore((s) => s.settingsOpen);
  const pathname = usePathname();

  useEffect(() => {
    init();
  }, [init]);

  if (pathname && EMBED_PATTERN.test(pathname)) return null;

  return (
    <>
      {/* Stays mounted under the dialog so focus can return to Customize. */}
      {bannerVisible ? <ConsentBanner /> : null}
      {settingsOpen ? <ConsentSettingsDialog /> : null}
    </>
  );
}
