'use server';

import { serverAuthFetch } from '@/shared/lib/server-auth-fetch';
import type {
  AdminDecision,
  AdminReport,
  AdminReportFilters,
  AdminReportsPage,
  AuditEntry,
  ModActionResult,
  ModerationActionInput,
  ModerationSettings,
  ModerationSettingsInput,
} from './moderation.types';
import type { Decision } from '@/features/moderation/types';

const BASE = '/admin/moderation';
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

function failure(status: number): ModActionResult<never> {
  if (status === 403 || status === 401)
    return { ok: false, error: 'forbidden' };
  if (status === 409) return { ok: false, error: 'conflict' };
  if (status === 400) return { ok: false, error: 'validation' };
  return { ok: false, error: 'generic' };
}

async function call<T>(
  path: string,
  init?: RequestInit,
): Promise<ModActionResult<T>> {
  try {
    const res = await serverAuthFetch(`${BASE}${path}`, init);
    if (!res.ok) return failure(res.status);
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, error: 'generic' };
  }
}

function idOrThrow(id: string): string {
  if (!SAFE_ID.test(id)) throw new Error('Invalid id');
  return encodeURIComponent(id);
}

export async function listReportsAction(
  filters: AdminReportFilters,
): Promise<ModActionResult<AdminReportsPage>> {
  const q = new URLSearchParams();
  if (filters.status) q.set('status', filters.status);
  if (filters.targetType) q.set('targetType', filters.targetType);
  if (filters.reason) q.set('reason', filters.reason);
  q.set('page', String(filters.page ?? 1));
  q.set('limit', '25');
  return call<AdminReportsPage>(`/reports?${q.toString()}`);
}

export async function getReportAction(
  id: string,
): Promise<ModActionResult<AdminReport>> {
  return call<AdminReport>(`/reports/${idOrThrow(id)}`);
}

export async function actOnReportAction(
  id: string,
  input: ModerationActionInput,
): Promise<ModActionResult<AdminReport>> {
  return call<AdminReport>(`/reports/${idOrThrow(id)}/action`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function addNoteAction(
  id: string,
  text: string,
): Promise<ModActionResult<AdminReport>> {
  return call<AdminReport>(`/reports/${idOrThrow(id)}/notes`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

export async function getAuditAction(
  reportId: string,
): Promise<ModActionResult<AuditEntry[]>> {
  return call<AuditEntry[]>(
    `/audit?reportId=${encodeURIComponent(idOrThrow(reportId))}`,
  );
}

export async function listAppealsAction(): Promise<
  ModActionResult<AdminDecision[]>
> {
  return call<AdminDecision[]>('/decisions?appealStatus=pending');
}

export async function resolveAppealAction(
  id: string,
  outcome: 'upheld' | 'reversed',
  note: string,
): Promise<ModActionResult<Decision>> {
  return call<Decision>(`/decisions/${idOrThrow(id)}/appeal-resolution`, {
    method: 'POST',
    body: JSON.stringify({ outcome, note }),
  });
}

export async function getSettingsAction(): Promise<
  ModActionResult<ModerationSettings>
> {
  return call<ModerationSettings>('/settings');
}

export async function saveSettingsAction(
  input: ModerationSettingsInput,
): Promise<ModActionResult<ModerationSettings>> {
  return call<ModerationSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}
