'use client';

import { useId, useState } from 'react';
import {
  Button,
  Checkbox,
  GlassCard,
  Input,
  Notice,
  Select,
  TextArea,
} from '@arcadeum/ui';
import { ApiError } from '@/shared/lib/api-client';
import { useLocale } from '@/shared/config/useRoutes';
import { moderationApi } from '../api';
import { REPORT_REASONS, type ReportReason } from '../types';
import { validateNotice, type NoticeForm } from '../lib/noticeValidation';
import { NoticeStatusLookup } from './NoticeStatusLookup';
import { useModT } from './useModT';

const EMPTY: NoticeForm = {
  location: '',
  reason: '',
  explanation: '',
  name: '',
  email: '',
  isAuthority: false,
  goodFaith: false,
};

/** Public DSA Art. 16 notice form (no account required). */
export function IllegalContentForm({ appName }: { appName: string }) {
  const t = useModT();
  const locale = useLocale();
  const ids = {
    location: useId(),
    locationHint: useId(),
    explanation: useId(),
    explanationHint: useId(),
    name: useId(),
    email: useId(),
    contactHint: useId(),
  };
  const [form, setForm] = useState<NoticeForm>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const set = <K extends keyof NoticeForm>(key: K, value: NoticeForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validateNotice(form);
    if (!v.ok) {
      setError(t(`notice.errors.${v.error}`));
      return;
    }
    setPending(true);
    setError(null);
    try {
      const receipt = await moderationApi.submitNotice({
        ...v.payload,
        locale,
      });
      setReference(receipt.reference);
      setForm(EMPTY);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429
          ? t('notice.errors.rateLimited')
          : t('notice.errors.generic'),
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 text-sm text-[var(--neutral)]">
        {t('notice.intro', { appName })}
      </p>
      <Notice tone="info">{t('notice.inAppHint')}</Notice>

      {reference ? (
        <Notice tone="success" data-testid="notice-success">
          <strong>{t('notice.successTitle')}. </strong>
          {t('notice.successBody', { reference })}
        </Notice>
      ) : null}

      <GlassCard className="p-5">
        <form
          noValidate
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-4"
          data-testid="notice-form"
        >
          <label htmlFor={ids.location} className="flex flex-col gap-1 text-sm">
            <span className="font-semibold">{t('notice.locationLabel')}</span>
            <Input
              id={ids.location}
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              aria-describedby={ids.locationHint}
              required
              data-testid="notice-location"
            />
            <span
              id={ids.locationHint}
              className="text-xs text-[var(--neutral)]"
            >
              {t('notice.locationHint')}
            </span>
          </label>

          <div className="flex flex-col gap-1 text-sm">
            <span className="font-semibold">{t('notice.reasonLabel')}</span>
            <Select
              aria-label={t('notice.reasonLabel')}
              value={form.reason}
              onValueChange={(v) => set('reason', v as ReportReason)}
              options={[
                ...(form.reason
                  ? []
                  : [{ value: '', label: t('notice.reasonPlaceholder') }]),
                ...REPORT_REASONS.map((r) => ({
                  value: r,
                  label: t(`reasons.${r}`),
                })),
              ]}
              fullWidth
              data-testid="notice-reason"
            />
          </div>

          <label
            htmlFor={ids.explanation}
            className="flex flex-col gap-1 text-sm"
          >
            <span className="font-semibold">
              {t('notice.explanationLabel')}
            </span>
            <TextArea
              id={ids.explanation}
              value={form.explanation}
              onChange={(e) =>
                set('explanation', e.target.value.slice(0, 4000))
              }
              rows={6}
              fullWidth
              required
              aria-describedby={ids.explanationHint}
              data-testid="notice-explanation"
            />
            <span
              id={ids.explanationHint}
              className="text-xs text-[var(--neutral)]"
            >
              {t('notice.explanationHint')}
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label htmlFor={ids.name} className="flex flex-col gap-1 text-sm">
              <span className="font-semibold">{t('notice.nameLabel')}</span>
              <Input
                id={ids.name}
                value={form.name}
                autoComplete="name"
                onChange={(e) => set('name', e.target.value)}
                aria-describedby={ids.contactHint}
                data-testid="notice-name"
              />
            </label>
            <label htmlFor={ids.email} className="flex flex-col gap-1 text-sm">
              <span className="font-semibold">{t('notice.emailLabel')}</span>
              <Input
                id={ids.email}
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                aria-describedby={ids.contactHint}
                data-testid="notice-email"
              />
            </label>
          </div>
          <span
            id={ids.contactHint}
            className="-mt-2 text-xs text-[var(--neutral)]"
          >
            {t('notice.contactHint')}
          </span>

          <Checkbox
            checked={form.isAuthority}
            onCheckedChange={(v) => set('isAuthority', v)}
            label={t('notice.authorityLabel')}
            testId="notice-authority"
          />
          <Checkbox
            checked={form.goodFaith}
            onCheckedChange={(v) => set('goodFaith', v)}
            label={t('notice.goodFaithLabel')}
            required
            testId="notice-good-faith"
          />

          {error ? (
            <Notice tone="danger" role="alert" data-testid="notice-error">
              {error}
            </Notice>
          ) : null}

          <div>
            <Button
              type="submit"
              disabled={pending}
              data-testid="notice-submit"
            >
              {pending ? t('notice.submitting') : t('notice.submit')}
            </Button>
          </div>
        </form>
      </GlassCard>

      <NoticeStatusLookup
        key={reference ?? 'none'}
        initialReference={reference ?? ''}
      />
    </div>
  );
}
