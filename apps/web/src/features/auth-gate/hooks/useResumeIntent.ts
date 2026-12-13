'use client';

import { useEffect, useRef } from 'react';
import {
  RESUME_PARAM,
  parseResumeIntent,
  withResumeIntent,
  type ResumeKind,
} from '../lib/session-gate';

/**
 * After sign-in the user lands back on `...?resume=<kind>:<id>`. Once the
 * session is known, calls `onResume` once and strips the param from the URL
 * (history.replaceState, no navigation) so a reload does not reopen it.
 * Reads window.location instead of useSearchParams to keep static pages
 * free of a Suspense bailout.
 */
type ResumeIntent = { kind: ResumeKind; subjectId: string };

export function useResumeIntent(
  enabled: boolean,
  onResume: (intent: ResumeIntent) => void,
  /** Only consume intents this caller owns (several cards on one page). */
  accept?: (intent: ResumeIntent) => boolean,
) {
  const doneRef = useRef(false);
  const onResumeRef = useRef(onResume);
  const acceptRef = useRef(accept);
  useEffect(() => {
    onResumeRef.current = onResume;
    acceptRef.current = accept;
  }, [onResume, accept]);

  useEffect(() => {
    if (!enabled || doneRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const intent = parseResumeIntent(params.get(RESUME_PARAM));
    if (!intent) return;
    if (acceptRef.current && !acceptRef.current(intent)) return;
    doneRef.current = true;
    const { pathname, search, hash } = window.location;
    window.history.replaceState(
      window.history.state,
      '',
      withResumeIntent(`${pathname}${search}${hash}`, null),
    );
    onResumeRef.current(intent);
  }, [enabled]);
}
