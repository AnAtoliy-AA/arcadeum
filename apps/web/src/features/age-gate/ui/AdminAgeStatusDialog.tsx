'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { Button, Modal, ModalContent } from '@arcadeum/ui';
import {
  useTranslation,
  type TranslationKey,
} from '@/shared/i18n/useTranslation';
import { useLanguage } from '@/shared/i18n/useLanguage';
import { formatDateTime } from '@/shared/i18n/formatters';
import type { Locale } from '@/shared/config/locale-slugs';
import {
  fetchAdminAgeStatus,
  resetAdminAgeStatus,
  type AdminAgeStatus,
} from '../api';

interface AdminAgeStatusDialogProps {
  userId: string | null;
  onClose: () => void;
}

type ViewState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; status: AdminAgeStatus };

/** Admin view of a user's age status, with a declaration reset. */
export function AdminAgeStatusDialog({
  userId,
  onClose,
}: AdminAgeStatusDialogProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const titleId = useId();
  const [view, setView] = useState<ViewState>({ kind: 'loading' });
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchAdminAgeStatus(userId)
      .then((status) => {
        if (!cancelled) setView({ kind: 'ready', status });
      })
      .catch(() => {
        if (!cancelled) setView({ kind: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleReset = useCallback(async () => {
    if (!userId) return;
    setResetting(true);
    try {
      setView({ kind: 'ready', status: await resetAdminAgeStatus(userId) });
    } catch {
      setView({ kind: 'error' });
    } finally {
      setResetting(false);
    }
  }, [userId]);

  const unknown = t('auth.ageGate.admin.unknown');
  const rows = (s: AdminAgeStatus): Array<[string, string]> => [
    [
      t('auth.ageGate.admin.band'),
      t(`auth.ageGate.admin.bands.${s.band}` as TranslationKey),
    ],
    [
      t('auth.ageGate.admin.declared'),
      s.declared
        ? t('auth.ageGate.admin.declared')
        : t('auth.ageGate.admin.notDeclared'),
    ],
    [
      t('auth.ageGate.admin.birth'),
      s.birthYear && s.birthMonth
        ? `${String(s.birthMonth).padStart(2, '0')}/${s.birthYear}`
        : unknown,
    ],
    [t('auth.ageGate.admin.age'), s.age !== null ? String(s.age) : unknown],
    [
      t('auth.ageGate.admin.country'),
      s.countryCode ? s.countryCode.toUpperCase() : unknown,
    ],
    [t('auth.ageGate.admin.consentAge'), String(s.consentAge)],
    [
      t('auth.ageGate.admin.source'),
      s.source
        ? t(`auth.ageGate.admin.sources.${s.source}` as TranslationKey)
        : unknown,
    ],
    [
      t('auth.ageGate.admin.declaredAt'),
      s.declaredAt
        ? formatDateTime(s.declaredAt, (locale ?? 'en') as Locale)
        : unknown,
    ],
    [t('auth.ageGate.admin.mode'), s.mode],
  ];

  return (
    <Modal open={userId !== null} onClose={onClose} ariaLabelledBy={titleId}>
      <ModalContent maxWidth="440px" data-testid="admin-age-dialog">
        <div className="flex flex-col gap-4 p-6">
          <h2
            id={titleId}
            className="m-0 text-lg font-bold text-[var(--color)]"
          >
            {t('auth.ageGate.admin.title')}
          </h2>
          {view.kind === 'loading' && (
            <p
              role="status"
              className="m-0 text-sm text-[var(--textSecondary)]"
              data-testid="admin-age-loading"
            >
              {t('auth.ageGate.admin.loading')}
            </p>
          )}
          {view.kind === 'error' && (
            <p
              role="alert"
              className="m-0 text-sm text-[var(--errorFg)]"
              data-testid="admin-age-error"
            >
              {t('auth.ageGate.admin.error')}
            </p>
          )}
          {view.kind === 'ready' && (
            <>
              <dl
                className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm"
                data-testid="admin-age-details"
              >
                {rows(view.status).map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-[var(--textSecondary)]">{label}</dt>
                    <dd className="m-0 font-medium text-[var(--color)]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="m-0 text-xs text-[var(--textSecondary)]">
                {t('auth.ageGate.admin.resetHint')}
              </p>
            </>
          )}
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            {view.kind === 'ready' && view.status.declared && (
              <Button
                variant="secondary"
                fullWidth
                loading={resetting}
                disabled={resetting}
                onClick={() => void handleReset()}
                data-testid="admin-age-reset"
              >
                {t('auth.ageGate.admin.reset')}
              </Button>
            )}
            <Button
              variant="ghost"
              fullWidth
              onClick={onClose}
              data-testid="admin-age-close"
            >
              {t('auth.ageGate.admin.close')}
            </Button>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
