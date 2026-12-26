'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Toggle,
} from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useLanguage } from '@/shared/i18n/useLanguage';
import { useRoutes } from '@/shared/config/useRoutes';
import { effectiveChoices } from '../model/consent';
import { useConsentStore } from '../model/consentStore';
import {
  CONSENT_CATEGORIES,
  type ConsentCategory,
  type ConsentChoices,
} from '../model/types';
import { focusMainContent } from './focus';

const TITLE_ID = 'cookie-settings-title';

/** Customize dialog: per-category toggles, opened from banner or footer. */
export default function ConsentSettingsDialog() {
  const open = useConsentStore((s) => s.settingsOpen);
  if (!open) return null;
  return <SettingsDialogBody />;
}

function SettingsDialogBody() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const routes = useRoutes();
  const record = useConsentStore((s) => s.record);
  const regime = useConsentStore((s) => s.regime);
  const gpc = useConsentStore((s) => s.gpc);
  const close = useConsentStore((s) => s.closeSettings);
  const save = useConsentStore((s) => s.save);
  const acceptAll = useConsentStore((s) => s.acceptAll);
  const rejectAll = useConsentStore((s) => s.rejectAll);
  // Draft starts from what is in force now (stored choice or regional default).
  const [draft, setDraft] = useState<ConsentChoices>(() =>
    effectiveChoices({ record, regime, gpc }),
  );
  const firstDecision = record === null;

  const finish = (action: () => void) => {
    action();
    // On a first decision the banner (the dialog's opener) disappears.
    if (firstDecision) focusMainContent();
  };

  const isOn = (category: ConsentCategory) =>
    category === 'necessary' ? true : draft[category];

  return (
    <Modal open onClose={close} ariaLabelledBy={TITLE_ID}>
      <ModalContent maxWidth={560} data-testid="cookie-settings-dialog">
        <ModalHeader
          onClose={close}
          closeLabel={t('pages.cookieConsent.dialog.close')}
        >
          <ModalTitle id={TITLE_ID}>
            {t('pages.cookieConsent.dialog.title')}
          </ModalTitle>
        </ModalHeader>
        <ModalBody className="flex flex-col gap-4">
          <p className="m-0 text-sm leading-relaxed text-[var(--textSecondary)]">
            {t('pages.cookieConsent.dialog.intro')}
          </p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {CONSENT_CATEGORIES.map((category) => {
              const locked = category === 'necessary';
              const gpcLocked = category === 'marketing' && gpc;
              const descId = `cookie-category-${category}-desc`;
              return (
                <li
                  key={category}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-3"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-sm font-semibold">
                      {t(`pages.cookieConsent.categories.${category}.title`)}
                    </span>
                    <span
                      id={descId}
                      className="text-xs leading-relaxed text-[var(--textSecondary)]"
                    >
                      {t(
                        `pages.cookieConsent.categories.${category}.description`,
                      )}
                      {gpcLocked
                        ? ` ${t('pages.cookieConsent.dialog.gpcLocked')}`
                        : ''}
                    </span>
                  </div>
                  {locked ? (
                    <span className="shrink-0 text-xs font-semibold text-[var(--successFg)]">
                      {t('pages.cookieConsent.dialog.alwaysOn')}
                    </span>
                  ) : (
                    <div className="shrink-0">
                      <Toggle
                        checked={isOn(category) && !gpcLocked}
                        disabled={gpcLocked}
                        onCheckedChange={(next) =>
                          setDraft((d) => ({ ...d, [category]: next }))
                        }
                        ariaLabel={t(
                          `pages.cookieConsent.categories.${category}.title`,
                        )}
                        onLabel={t('pages.cookieConsent.dialog.on')}
                        offLabel={t('pages.cookieConsent.dialog.off')}
                        testId={`cookie-toggle-${category}`}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {record ? (
            <p
              className="m-0 text-xs text-[var(--textSecondary)]"
              data-testid="cookie-last-saved"
            >
              {t('pages.cookieConsent.dialog.lastSaved', {
                date: new Date(record.ts).toLocaleString(
                  locale === 'by' ? 'be' : locale,
                ),
              })}
            </p>
          ) : null}
          <Link
            href={routes.cookies}
            onClick={close}
            className="text-sm font-semibold text-[var(--color)] underline underline-offset-2 hover:text-[var(--primaryFg)]"
          >
            {t('pages.cookieConsent.dialog.policyLink')}
          </Link>
        </ModalBody>
        <ModalFooter className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            variant="secondary"
            size="md"
            onClick={() => finish(rejectAll)}
            data-testid="cookie-dialog-reject-all"
          >
            {t('pages.cookieConsent.dialog.rejectAll')}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => finish(acceptAll)}
            data-testid="cookie-dialog-accept-all"
          >
            {t('pages.cookieConsent.dialog.acceptAll')}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => finish(() => save(draft))}
            data-testid="cookie-save"
          >
            {t('pages.cookieConsent.dialog.save')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
