import { beforeEach, describe, expect, it, vi } from 'vitest';

const posthog = vi.hoisted(() => ({
  init: vi.fn(),
  capture: vi.fn(),
  set_config: vi.fn(),
  opt_in_capturing: vi.fn(),
  opt_out_capturing: vi.fn(),
}));
const importSpy = vi.hoisted(() => vi.fn());

vi.mock('posthog-js', () => {
  importSpy();
  return { default: posthog };
});

import {
  __resetPostHogForTests,
  applyPostHogMode,
  sendPostHogEvent,
} from './posthog';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  __resetPostHogForTests();
  Object.values(posthog).forEach((fn) => fn.mockClear());
});

describe('PostHog consent modes', () => {
  it('does not initialize without consent', async () => {
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'off');
    sendPostHogEvent('game.started', {});
    await flush();
    expect(posthog.init).not.toHaveBeenCalled();
    expect(posthog.capture).not.toHaveBeenCalled();
  });

  it('initializes with cookie persistence after analytics consent', async () => {
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'full');
    await flush();
    expect(posthog.init).toHaveBeenCalledWith(
      'phc_key',
      expect.objectContaining({
        api_host: 'https://eu.i.posthog.com',
        persistence: 'localStorage+cookie',
        autocapture: false,
      }),
    );
    sendPostHogEvent('game.started', { gameId: 'chess' });
    await flush();
    expect(posthog.capture).toHaveBeenCalledWith('game.started', {
      gameId: 'chess',
    });
  });

  it('uses memory persistence in cookieless mode', async () => {
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'memory');
    await flush();
    expect(posthog.init).toHaveBeenCalledWith(
      'phc_key',
      expect.objectContaining({ persistence: 'memory' }),
    );
  });

  it('stops capturing and drops to memory when consent is withdrawn', async () => {
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'full');
    await flush();
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'off');
    await flush();
    expect(posthog.opt_out_capturing).toHaveBeenCalled();
    expect(posthog.set_config).toHaveBeenCalledWith({
      persistence: 'memory',
      disable_persistence: true,
    });
    sendPostHogEvent('game.started', {});
    await flush();
    expect(posthog.capture).not.toHaveBeenCalled();
  });

  it('opts back in without re-initializing when consent returns', async () => {
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'full');
    await flush();
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'off');
    applyPostHogMode('phc_key', 'https://eu.i.posthog.com', 'full');
    await flush();
    expect(posthog.init).toHaveBeenCalledTimes(1);
    expect(posthog.opt_in_capturing).toHaveBeenCalled();
  });
});
