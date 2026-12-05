import type { NoticePayload, ReportReason } from '../types';

export interface NoticeForm {
  location: string;
  reason: ReportReason | '';
  explanation: string;
  name: string;
  email: string;
  isAuthority: boolean;
  goodFaith: boolean;
}

export type NoticeError =
  'location' | 'reason' | 'explanation' | 'contact' | 'goodFaith';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Mirrors the BE rules (DSA Art. 16(2)): location, explanation, good faith,
 * and name + email except for child sexual abuse material notices.
 */
export function validateNotice(
  form: NoticeForm,
): { ok: true; payload: NoticePayload } | { ok: false; error: NoticeError } {
  const location = form.location.trim();
  if (location.length < 3) return { ok: false, error: 'location' };
  if (!form.reason) return { ok: false, error: 'reason' };
  const explanation = form.explanation.trim();
  if (explanation.length < 20) return { ok: false, error: 'explanation' };
  const name = form.name.trim();
  const email = form.email.trim();
  const anonymousAllowed = form.reason === 'child_safety';
  const emailOk = email === '' ? anonymousAllowed : EMAIL.test(email);
  if (!emailOk || (!anonymousAllowed && !name)) {
    return { ok: false, error: 'contact' };
  }
  if (!form.goodFaith) return { ok: false, error: 'goodFaith' };
  return {
    ok: true,
    payload: {
      location: location.slice(0, 2048),
      reason: form.reason,
      explanation: explanation.slice(0, 4000),
      ...(name ? { name: name.slice(0, 120) } : {}),
      ...(email ? { email } : {}),
      goodFaith: true,
      isAuthority: form.isAuthority,
    },
  };
}
