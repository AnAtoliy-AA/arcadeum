/**
 * A director restart must not start a game the admin stopped: with admin
 * control the real Supervisor waits for the first config read.
 */
import { loadConfig } from './config';
import { ControlLoop } from './control';
import type { ControlClient } from './controlClient';
import { ErrorRing } from './errorRing';
import type { Pipeline } from './pipeline';
import { settings } from './remoteFixture';
import { Supervisor } from './supervisor';

const TOKEN = 'a'.repeat(48);

function run(enabled: boolean | 'unreachable') {
  const config = loadConfig({ STREAM_SERVICE_TOKEN: TOKEN }, []);
  const started = jest.fn(() => Promise.resolve());
  const supervisor = new Supervisor({
    config,
    log: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
    health: { update: jest.fn() },
    alert: jest.fn(() => Promise.resolve(true)),
    createPipeline: () =>
      ({
        director: { inGame: false, cancelStopAfterGame: jest.fn() },
        start: started,
        stop: jest.fn(() => Promise.resolve()),
        markFfmpegDirty: jest.fn(),
      }) as unknown as Pipeline,
    killed: () => false,
    startEnabled: !config.control.enabled,
  });
  const client: ControlClient = {
    fetchConfig: jest.fn(() =>
      enabled === 'unreachable'
        ? Promise.reject(new Error('ECONNREFUSED'))
        : Promise.resolve({
            kind: 'modified' as const,
            body: { version: 9, config: settings({ enabled }) },
            etag: '"stream-v9"',
          }),
    ),
    fetchCommands: jest.fn(() => Promise.resolve([])),
    ackCommand: jest.fn(() => Promise.resolve()),
    postStatus: jest.fn(() => Promise.resolve()),
  };
  const loop = new ControlLoop({
    config,
    client,
    supervisor,
    health: {
      snapshot: () => ({
        state: 'stopped',
        currentGame: null,
        gamesPlayed: 0,
        lastRestartReason: null,
        lastRestartAt: null,
        ffmpegFps: 0,
        ffmpegFrames: 0,
        ffmpegRestarts: 0,
        dryRun: true,
        killed: false,
        uptimeSec: 0,
        updatedAt: 'x',
      }),
    },
    ring: new ErrorRing(),
    log: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
  });
  return { config, supervisor, loop, started };
}

describe('director startup gate', () => {
  it('is on whenever control credentials are configured', () => {
    expect(run(true).config.control.enabled).toBe(true);
    expect(loadConfig({}, []).control.enabled).toBe(false);
  });

  it('boot tick before any config read starts nothing', async () => {
    const { supervisor, started } = run(true);
    await supervisor.tick();
    expect(started).not.toHaveBeenCalled();
  });

  it('starts once the first config read says enabled', async () => {
    const { supervisor, loop, started } = run(true);
    await supervisor.tick();
    await loop.poll();
    expect(started).toHaveBeenCalledTimes(1);
  });

  it('stays stopped when the saved config says stopped', async () => {
    const { supervisor, loop, started } = run(false);
    await supervisor.tick();
    await loop.poll();
    await supervisor.tick();
    expect(started).not.toHaveBeenCalled();
  });

  it('stays stopped while the backend is unreachable', async () => {
    const { supervisor, loop, started } = run('unreachable');
    await supervisor.tick();
    await loop.poll();
    await supervisor.tick();
    expect(started).not.toHaveBeenCalled();
  });
});
