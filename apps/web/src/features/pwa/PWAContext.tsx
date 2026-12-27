'use client';

import { useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import {
  BeforeInstallPromptEvent,
  PWAContextValue,
  PWAContext,
} from './context';
import dynamic from 'next/dynamic';

// Install and offline prompts only appear after hydration and a trigger, so
// they stay out of the shared first-load JS.
const InstallPWAModal = dynamic(
  () => import('./InstallPWA').then((m) => m.InstallPWAModal),
  { ssr: false },
);
const InstallPWABanner = dynamic(
  () => import('./InstallPWABanner').then((m) => m.InstallPWABanner),
  { ssr: false },
);
const OfflineGamesPrompt = dynamic(
  () =>
    import('@/features/offline-download/ui/OfflineGamesPrompt').then(
      (m) => m.OfflineGamesPrompt,
    ),
  { ssr: false },
);

interface PWAProviderProps {
  children: ReactNode;
}

export function PWAProvider({ children }: PWAProviderProps) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsModalOpen(false);
    };

    const checkIfInstalled = () => {
      if (
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      ) {
        setIsInstalled(true);
      }
    };

    checkIfInstalled();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const openModal = useCallback(() => {
    if (!isInstalled) {
      setIsModalOpen(true);
    }
  }, [isInstalled]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    // A deferred event can only be prompted once, accepted or not.
    setDeferredPrompt(null);
    if (outcome === 'accepted') setIsModalOpen(false);
  }, [deferredPrompt]);

  // Memoized so a prompt/modal flip doesn't re-render every consumer of the
  // app-wide provider (header menus etc.) when unrelated state changes.
  const value: PWAContextValue = useMemo(
    () => ({
      canInstall: !isInstalled,
      isInstalled,
      isModalOpen,
      openModal,
      closeModal,
      install,
      isPromptAvailable: deferredPrompt !== null,
    }),
    [isInstalled, isModalOpen, openModal, closeModal, install, deferredPrompt],
  );

  return (
    <PWAContext.Provider value={value}>
      {children}
      <InstallPWAModal />
      <InstallPWABanner />
      <OfflineGamesPrompt />
    </PWAContext.Provider>
  );
}
