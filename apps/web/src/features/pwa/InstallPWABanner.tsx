'use client';

import { useEffect, useState } from 'react';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { appConfig } from '@/shared/config/app-config';
import { useConsentStore } from '@/features/consent';
import { usePWAOptional } from './context';

export const INSTALL_BANNER_DISMISS_KEY = 'arcadeum-install-banner-dismissed';
export const INSTALL_BANNER_SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
export const INSTALL_BANNER_DELAY_MS = 20_000;

export function isInstallBannerSnoozed(now = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(INSTALL_BANNER_DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    return Number.isFinite(at) && now - at < INSTALL_BANNER_SNOOZE_MS;
  } catch {
    // Storage blocked: stay quiet rather than nag on every page.
    return true;
  }
}

function snoozeInstallBanner(): void {
  try {
    localStorage.setItem(INSTALL_BANNER_DISMISS_KEY, String(Date.now()));
  } catch {
    /* storage unavailable */
  }
}

/**
 * Friendly, dismissible "Install app" prompt. It is the only caller of the
 * stored `beforeinstallprompt` event besides the install modal, so the
 * browser's "preventDefault() called, prompt() not called" notice is resolved
 * by a real user gesture. Shown only when the browser says the app is
 * installable, after the visitor has made a cookie choice (never stacked on
 * the consent banner) and after a short delay.
 */
export function InstallPWABanner() {
  const { t } = useTranslation();
  const pwa = usePWAOptional();
  const consentReady = useConsentStore((s) => s.ready);
  const consentDecided = useConsentStore(
    (s) => s.record !== null || s.regime === 'opt-out',
  );
  const [visible, setVisible] = useState(false);

  const eligible =
    !!pwa &&
    pwa.isPromptAvailable &&
    !pwa.isInstalled &&
    consentReady &&
    consentDecided;

  useEffect(() => {
    if (!eligible) return;
    const timer = setTimeout(() => {
      if (!isInstallBannerSnoozed()) setVisible(true);
    }, INSTALL_BANNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [eligible]);

  if (!pwa || !visible || !eligible) return null;

  const dismiss = () => {
    snoozeInstallBanner();
    setVisible(false);
  };

  const install = async () => {
    setVisible(false);
    snoozeInstallBanner();
    await pwa.install();
  };

  return (
    <div
      role="region"
      aria-label={t('pwa.install.title', { appName: appConfig.appName })}
      data-testid="install-pwa-banner"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-[460px] flex-col gap-3 rounded-[20px] border border-glass-border bg-glass-bg p-4 shadow-lg backdrop-blur-md sm:flex-row sm:items-center"
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[15px] font-semibold text-color">
          {t('pwa.install.title', { appName: appConfig.appName })}
        </p>
        <p className="m-0 mt-1 text-[13px] leading-5 text-color opacity-70">
          {t('pwa.install.description', { appName: appConfig.appName })}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="ghost" size="sm" onClick={dismiss}>
          {t('pwa.install.notNow')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => void install()}
          data-testid="install-pwa-banner-cta"
        >
          {t('pwa.install.button')}
        </Button>
      </div>
    </div>
  );
}
