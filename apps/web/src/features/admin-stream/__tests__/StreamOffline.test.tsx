import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { interpolate } from '@arcadeum/games-core';
import { adminStreamEn } from '@/shared/i18n/messages/pages/admin-stream/en';
import { adminStreamRu } from '@/shared/i18n/messages/pages/admin-stream/ru';
import { adminStreamBy } from '@/shared/i18n/messages/pages/admin-stream/by';
import { adminStreamEs } from '@/shared/i18n/messages/pages/admin-stream/es';
import { adminStreamFr } from '@/shared/i18n/messages/pages/admin-stream/fr';
import { makeCommand, makeStatus, makeView } from './fixtures';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) => {
      let cur: unknown = { pages: { adminStream: adminStreamEn } };
      for (const p of key.split('.')) {
        if (cur && typeof cur === 'object' && p in cur)
          cur = (cur as Record<string, unknown>)[p];
        else return key;
      }
      return typeof cur === 'string' ? interpolate(cur, params ?? {}) : key;
    },
  }),
}));

vi.mock('@/features/games/registry', () => ({
  gameMetadata: { chess_v1: { name: 'Chess' } },
}));

const actions = vi.hoisted(() => ({
  saveStreamSettingsAction: vi.fn(),
  sendStreamCommandAction: vi.fn(),
  loadStreamStatusAction: vi.fn(),
  loadStreamAuditAction: vi.fn(),
  loadStreamSettingsAction: vi.fn(),
  loadStreamCommandsAction: vi.fn(),
}));
vi.mock('../server/stream.actions', () => actions);

import { AdminStreamView } from '../ui/AdminStreamView';

const neverReported = makeStatus({
  online: false,
  lastReportAt: null,
  state: null,
  currentGame: null,
  appliedConfigVersion: null,
});
const stale = makeStatus({
  online: false,
  lastReportAt: '2026-11-29T09:00:00.000Z',
  state: 'live',
});

function renderView(over: Partial<Parameters<typeof AdminStreamView>[0]> = {}) {
  return render(
    <AdminStreamView
      initialSettings={makeView()}
      initialStatus={neverReported}
      initialAudit={[]}
      initialCommands={[]}
      {...over}
    />,
  );
}

beforeEach(() => {
  actions.loadStreamStatusAction.mockResolvedValue({
    ok: true,
    data: neverReported,
  });
  actions.loadStreamAuditAction.mockResolvedValue({ ok: true, data: [] });
  actions.loadStreamSettingsAction.mockResolvedValue({
    ok: true,
    data: makeView(),
  });
  actions.loadStreamCommandsAction.mockResolvedValue({ ok: true, data: [] });
});
afterEach(() => vi.clearAllMocks());

describe('stream server offline', () => {
  it('explains prominently that commands are only queued', () => {
    renderView();
    const panel = screen.getByTestId('stream-offline-panel');
    expect(panel).toHaveTextContent(
      'Stream server is offline: commands are queued until it connects',
    );
    expect(panel).toHaveTextContent(/never connected to this backend/);
    expect(panel).toHaveTextContent(/expire after 2 minutes/);
    expect(screen.getByTestId('stream-never-reported')).toBeInTheDocument();
  });

  it('shows the setup steps expanded when the server never reported', () => {
    renderView();
    const steps = screen.getByTestId('stream-setup-steps');
    expect(steps.querySelectorAll('li')).toHaveLength(7);
    expect(steps).toHaveTextContent('STREAM_SERVICE_TOKEN');
    expect(steps).toHaveTextContent('systemctl enable --now arcadeum-stream');
    expect(steps).toHaveTextContent('curl -s localhost:9477');
    expect(screen.getByTestId('stream-setup-doc-link')).toHaveAttribute(
      'href',
      expect.stringContaining('apps/stream-director/README.md'),
    );
  });

  it('says when a known server stopped reporting, steps collapsed', () => {
    renderView({ initialStatus: stale });
    expect(screen.getByTestId('stream-stale-report')).toHaveTextContent(
      /last reported at/,
    );
    expect(screen.queryByTestId('stream-setup-steps')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Show steps/ }));
    expect(screen.getByTestId('stream-setup-steps')).toBeInTheDocument();
  });

  it('hides the panel while the server is online', () => {
    renderView({ initialStatus: makeStatus() });
    expect(screen.queryByTestId('stream-offline-panel')).toBeNull();
    expect(screen.queryByTestId('stream-offline-hint')).toBeNull();
  });

  it('relabels Start as "Queue start" with a hint', () => {
    renderView();
    const start = screen.getByTestId('stream-start');
    expect(start).toHaveTextContent('Queue start');
    expect(screen.getByTestId('stream-offline-hint')).toHaveTextContent(
      /only runs when the server connects/,
    );
  });

  it('Queue start gives queued feedback (never silent) and refreshes the list', async () => {
    actions.sendStreamCommandAction.mockResolvedValue({
      ok: true,
      data: makeCommand(),
    });
    actions.loadStreamCommandsAction.mockResolvedValue({
      ok: true,
      data: [makeCommand()],
    });
    renderView();
    fireEvent.click(screen.getByTestId('stream-start'));
    await waitFor(() =>
      expect(screen.getByTestId('stream-command-outcome')).toHaveAttribute(
        'data-kind',
        'queued',
      ),
    );
    const feedback = screen.getByTestId('stream-command-feedback');
    expect(feedback).toHaveTextContent(/Start is queued/);
    expect(feedback).toHaveTextContent(/begins automatically/);
    expect(await screen.findByTestId('stream-command-item')).toHaveAttribute(
      'data-state',
      'pending',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByTestId('stream-command-feedback')).toBeNull();
  });

  it('online Start gives "sent" feedback', async () => {
    actions.sendStreamCommandAction.mockResolvedValue({
      ok: true,
      data: makeCommand(),
    });
    renderView({
      initialStatus: makeStatus({ state: 'stopped', currentGame: null }),
    });
    expect(screen.getByTestId('stream-start')).toHaveTextContent(
      'Start stream',
    );
    fireEvent.click(screen.getByTestId('stream-start'));
    expect(await screen.findByText(/Command sent \(Start\)/)).toBeVisible();
  });

  it('shows an error when queueing fails', async () => {
    actions.sendStreamCommandAction.mockResolvedValue({
      ok: false,
      error: 'generic',
    });
    renderView();
    fireEvent.click(screen.getByTestId('stream-start'));
    expect(
      await screen.findByText('Could not send the command.'),
    ).toBeInTheDocument();
  });
});

describe('queued commands list', () => {
  it('shows each state with queue and expiry times', () => {
    renderView({
      initialCommands: [
        makeCommand({ id: 'a', status: 'pending' }),
        makeCommand({
          id: 'b',
          type: 'skip',
          status: 'picked_up',
          pickedUpAt: '2026-11-29T10:00:05.000Z',
        }),
        makeCommand({
          id: 'c',
          type: 'stop',
          graceful: true,
          status: 'done',
          ackedAt: '2026-11-29T10:00:06.000Z',
        }),
        makeCommand({ id: 'd', status: 'expired' }),
        makeCommand({
          id: 'e',
          type: 'restart_browser',
          status: 'failed',
          message: 'stream is not running',
        }),
      ],
    });
    const items = screen.getAllByTestId('stream-command-item');
    expect(items.map((i) => i.getAttribute('data-state'))).toEqual([
      'pending',
      'picked_up',
      'done',
      'expired',
      'failed',
    ]);
    expect(items[0]).toHaveTextContent('Waiting for the stream server');
    expect(items[0]).toHaveTextContent(/expires/);
    expect(items[1]).toHaveTextContent('Picked up');
    expect(items[2]).toHaveTextContent('(after the current game)');
    expect(items[3]).toHaveTextContent(/expired/);
    expect(items[4]).toHaveTextContent('stream is not running');
  });

  it('has explicit empty, loading and error states', async () => {
    const { unmount } = renderView();
    expect(screen.getByTestId('stream-commands-empty')).toBeInTheDocument();
    unmount();

    let resolve: (v: unknown) => void = () => {};
    actions.loadStreamCommandsAction.mockReturnValue(
      new Promise((r) => (resolve = r)),
    );
    const second = renderView({ initialCommands: null });
    expect(
      await screen.findByTestId('stream-commands-loading'),
    ).toBeInTheDocument();
    resolve({ ok: false, error: 'generic' });
    expect(
      await screen.findByTestId('stream-commands-error'),
    ).toBeInTheDocument();
    second.unmount();
  });
});

describe('i18n', () => {
  const keysOf = (o: object, prefix = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object'
        ? keysOf(v as object, `${prefix}${k}.`)
        : [`${prefix}${k}`],
    );

  it.each([
    ['ru', adminStreamRu],
    ['by', adminStreamBy],
    ['es', adminStreamEs],
    ['fr', adminStreamFr],
  ])('%s has every offline/commands/controls key', (_loc, messages) => {
    const pick = (m: Record<string, object>) =>
      ['offline', 'commands', 'controls'].flatMap((s) => keysOf(m[s], `${s}.`));
    expect(pick(messages as unknown as Record<string, object>).sort()).toEqual(
      pick(adminStreamEn as unknown as Record<string, object>).sort(),
    );
  });

  it('never uses an em dash', () => {
    for (const m of [
      adminStreamEn,
      adminStreamRu,
      adminStreamBy,
      adminStreamEs,
      adminStreamFr,
    ]) {
      expect(JSON.stringify(m)).not.toContain('—');
    }
  });
});
