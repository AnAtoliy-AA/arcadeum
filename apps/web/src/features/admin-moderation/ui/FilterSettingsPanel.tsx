'use client';

import { useEffect, useId, useState } from 'react';
import { Button, Input, Notice, Select, Spinner, TextArea } from '@arcadeum/ui';
import {
  getSettingsAction,
  saveSettingsAction,
} from '../server/moderation.actions';
import {
  CHAT_FILTER_MODES,
  type ChatFilterMode,
  type ModerationSettings,
} from '../server/moderation.types';
import { useAdminModT } from './useAdminModT';

/** Split a textarea into clean, de-duplicated words (exported for tests). */
export function parseWordList(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[\n,]/)
        .map((w) => w.trim().toLowerCase())
        .filter((w) => w.length > 0 && w.length <= 64),
    ),
  ];
}

type Form = {
  mode: ChatFilterMode;
  blocked: string;
  allowed: string;
  maxReports: string;
};

const toForm = (s: ModerationSettings): Form => ({
  mode: s.chatFilterMode,
  blocked: s.blockedWords.join('\n'),
  allowed: s.allowedWords.join('\n'),
  maxReports: String(s.maxReportsPerDay),
});

/** Chat word filter and report cap settings. */
export function FilterSettingsPanel() {
  const t = useAdminModT();
  const ids = { blocked: useId(), allowed: useId(), max: useId() };
  const [loaded, setLoaded] = useState<ModerationSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<'saved' | 'error' | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getSettingsAction().then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setLoaded(res.data);
        setForm(toForm(res.data));
      } else {
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <Notice tone="danger" role="alert">
        {t('admin.settings.error')}
      </Notice>
    );
  }
  if (!loaded || !form) {
    return <Spinner aria-label={t('admin.settings.loading')} />;
  }

  const save = async () => {
    setSaving(true);
    setFeedback(null);
    const max = Number(form.maxReports);
    const res = await saveSettingsAction({
      chatFilterMode: form.mode,
      blockedWords: parseWordList(form.blocked),
      allowedWords: parseWordList(form.allowed),
      maxReportsPerDay:
        Number.isInteger(max) && max > 0 ? Math.min(max, 1000) : null,
    });
    setSaving(false);
    if (res.ok) {
      setLoaded(res.data);
      setForm(toForm(res.data));
      setFeedback('saved');
    } else {
      setFeedback('error');
    }
  };

  return (
    <div
      className="flex max-w-2xl flex-col gap-4"
      data-testid="moderation-settings"
    >
      <Select
        aria-label={t('admin.settings.mode')}
        value={form.mode}
        onValueChange={(v) => setForm({ ...form, mode: v as ChatFilterMode })}
        options={CHAT_FILTER_MODES.map((m) => ({
          value: m,
          label: t(`admin.settings.modes.${m}`),
        }))}
        fullWidth
        data-testid="moderation-filter-mode"
      />
      <label htmlFor={ids.blocked} className="flex flex-col gap-1 text-sm">
        <span className="font-semibold">
          {t('admin.settings.blockedWords')}
        </span>
        <TextArea
          id={ids.blocked}
          value={form.blocked}
          onChange={(e) => setForm({ ...form, blocked: e.target.value })}
          rows={6}
          fullWidth
          data-testid="moderation-blocked-words"
        />
        <span className="text-xs text-[var(--neutral)]">
          {t('admin.settings.blockedHint', { count: loaded.builtInWordCount })}
        </span>
      </label>
      <label htmlFor={ids.allowed} className="flex flex-col gap-1 text-sm">
        <span className="font-semibold">
          {t('admin.settings.allowedWords')}
        </span>
        <TextArea
          id={ids.allowed}
          value={form.allowed}
          onChange={(e) => setForm({ ...form, allowed: e.target.value })}
          rows={3}
          fullWidth
        />
        <span className="text-xs text-[var(--neutral)]">
          {t('admin.settings.allowedHint')}
        </span>
      </label>
      <label htmlFor={ids.max} className="flex flex-col gap-1 text-sm">
        <span className="font-semibold">{t('admin.settings.maxReports')}</span>
        <Input
          id={ids.max}
          type="number"
          min={1}
          max={1000}
          value={form.maxReports}
          onChange={(e) => setForm({ ...form, maxReports: e.target.value })}
        />
      </label>
      {feedback ? (
        <Notice
          tone={feedback === 'saved' ? 'success' : 'danger'}
          role={feedback === 'saved' ? 'status' : 'alert'}
        >
          {feedback === 'saved'
            ? t('admin.settings.saved')
            : t('admin.settings.saveError')}
        </Notice>
      ) : null}
      <div>
        <Button
          onClick={() => void save()}
          disabled={saving}
          data-testid="moderation-settings-save"
        >
          {saving ? t('admin.settings.saving') : t('admin.settings.save')}
        </Button>
      </div>
    </div>
  );
}
