import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

let created = 0;
let resumed = 0;

class FakeAudioContext {
  /** Tests flip this to simulate the browser's autoplay suspension. */
  static initialState: 'running' | 'suspended' = 'running';
  state: 'running' | 'suspended' | 'closed' = FakeAudioContext.initialState;
  currentTime = 0;
  destination = {};
  constructor() {
    created++;
  }
  resume() {
    resumed++;
    this.state = 'running';
    return Promise.resolve();
  }
  createOscillator() {
    const param = {
      setValueAtTime() {},
      exponentialRampToValueAtTime() {},
      linearRampToValueAtTime() {},
    };
    return { type: '', frequency: param, connect() {}, start() {}, stop() {} };
  }
  createGain() {
    return {
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    };
  }
}

async function load() {
  // Fresh module each test so the shared AudioContext starts empty.
  vi.resetModules();
  const analytics = await import('../puzzle-analytics');
  const settings = await import('@/shared/lib/settings-storage');
  return { ...analytics, ...settings };
}

describe('playTacticsAudio', () => {
  beforeEach(() => {
    created = 0;
    resumed = 0;
    FakeAudioContext.initialState = 'running';
    localStorage.clear();
    vi.stubGlobal('AudioContext', FakeAudioContext);
    (window as unknown as { AudioContext: unknown }).AudioContext =
      FakeAudioContext;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is silent by default, because sound effects are opt-in', async () => {
    const { playTacticsAudio } = await load();
    playTacticsAudio('solve');
    playTacticsAudio('fail');
    expect(created).toBe(0);
  });

  it('is silent when sound is explicitly turned off', async () => {
    const { playTacticsAudio, saveStoredSettings } = await load();
    saveStoredSettings({ soundEnabled: false });
    playTacticsAudio('solve');
    expect(created).toBe(0);
  });

  it('plays once sound is enabled', async () => {
    const { playTacticsAudio, saveStoredSettings } = await load();
    saveStoredSettings({ soundEnabled: true });
    playTacticsAudio('solve');
    expect(created).toBe(1);
  });

  it('reuses one AudioContext no matter how many tones play', async () => {
    const { playTacticsAudio, saveStoredSettings } = await load();
    saveStoredSettings({ soundEnabled: true });
    for (const kind of ['solve', 'fail', 'fanfare', 'streak', 'solve'] as const)
      playTacticsAudio(kind);
    for (let i = 0; i < 20; i++) playTacticsAudio('solve');
    // Browsers cap live contexts (about 6); one per call used to exhaust them.
    expect(created).toBe(1);
  });

  it('resumes a context the browser suspended', async () => {
    FakeAudioContext.initialState = 'suspended';
    const { playTacticsAudio, saveStoredSettings } = await load();
    saveStoredSettings({ soundEnabled: true });
    playTacticsAudio('solve');
    // Autoplay policy leaves new contexts suspended until resumed.
    expect(resumed).toBe(1);
    expect(created).toBe(1);
  });

  it('does nothing when the browser has no Web Audio', async () => {
    const { playTacticsAudio, saveStoredSettings } = await load();
    saveStoredSettings({ soundEnabled: true });
    (window as unknown as { AudioContext?: unknown }).AudioContext = undefined;
    expect(() => playTacticsAudio('solve')).not.toThrow();
    expect(created).toBe(0);
  });
});
