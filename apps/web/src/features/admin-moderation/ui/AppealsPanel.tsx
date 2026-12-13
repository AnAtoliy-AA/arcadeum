'use client';

import { useEffect, useId, useState } from 'react';
import {
  Button,
  EmptyState,
  GlassCard,
  Notice,
  Spinner,
  TextArea,
} from '@arcadeum/ui';
import {
  listAppealsAction,
  resolveAppealAction,
} from '../server/moderation.actions';
import type { AdminDecision } from '../server/moderation.types';
import { useAdminModT } from './useAdminModT';

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; items: AdminDecision[] };

function AppealCard({
  decision,
  onResolved,
}: {
  decision: AdminDecision;
  onResolved: (id: string) => void;
}) {
  const t = useAdminModT();
  const noteId = useId();
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolve = async (outcome: 'upheld' | 'reversed') => {
    if (!note.trim()) {
      setError(t('admin.appeals.noteRequired'));
      return;
    }
    setPending(true);
    setError(null);
    const res = await resolveAppealAction(decision.id, outcome, note.trim());
    setPending(false);
    if (res.ok) onResolved(decision.id);
    else setError(t('admin.appeals.resolveError'));
  };

  return (
    <GlassCard
      className="flex flex-col gap-3 p-4"
      data-testid="moderation-appeal-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          {t(`center.actions.${decision.action}`)}
        </span>
        <span className="text-xs text-[var(--neutral)]">
          {t('admin.appeals.user', {
            name: decision.userName ?? decision.userId,
          })}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--neutral)]">
          {t('admin.appeals.statement')}
        </span>
        <p className="m-0 whitespace-pre-wrap text-sm">{decision.statement}</p>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--neutral)]">
          {t('admin.appeals.appealText')}
        </span>
        <p className="m-0 whitespace-pre-wrap text-sm">{decision.appealText}</p>
      </div>
      <label htmlFor={noteId} className="text-sm font-semibold">
        {t('admin.appeals.noteLabel')}
      </label>
      <TextArea
        id={noteId}
        value={note}
        onChange={(e) => setNote(e.target.value.slice(0, 2000))}
        rows={3}
        fullWidth
        data-testid="moderation-appeal-note"
      />
      {error ? (
        <Notice tone="danger" role="alert">
          {error}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => void resolve('upheld')}
          data-testid="moderation-appeal-uphold"
        >
          {t('admin.appeals.uphold')}
        </Button>
        <Button
          disabled={pending}
          onClick={() => void resolve('reversed')}
          data-testid="moderation-appeal-reverse"
        >
          {t('admin.appeals.reverse')}
        </Button>
      </div>
    </GlassCard>
  );
}

/** Pending appeals (DSA Art. 20 internal complaints). */
export function AppealsPanel() {
  const t = useAdminModT();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void listAppealsAction().then((res) => {
      if (cancelled) return;
      setState(res.ok ? { kind: 'ready', items: res.data } : { kind: 'error' });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.kind === 'loading') {
    return <Spinner aria-label={t('admin.appeals.loading')} />;
  }
  if (state.kind === 'error') {
    return (
      <Notice tone="danger" role="alert">
        {t('admin.appeals.error')}
      </Notice>
    );
  }
  return (
    <div className="flex flex-col gap-3" data-testid="moderation-appeals">
      {done ? <Notice tone="success">{t('admin.appeals.done')}</Notice> : null}
      {state.items.length === 0 ? (
        <EmptyState message={t('admin.appeals.empty')} />
      ) : (
        state.items.map((d) => (
          <AppealCard
            key={d.id}
            decision={d}
            onResolved={(id) => {
              setDone(true);
              setState({
                kind: 'ready',
                items: state.items.filter((x) => x.id !== id),
              });
            }}
          />
        ))
      )}
    </div>
  );
}
