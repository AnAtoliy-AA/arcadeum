import { describe, it, expect } from 'vitest';
import { resolveTowerDefenseOptions } from './options';

describe('resolveTowerDefenseOptions', () => {
  it('defaults to the classic mode and the fallback theme', () => {
    expect(resolveTowerDefenseOptions(undefined, 'zen')).toEqual({
      theme: 'zen',
      variant: 'zen',
      mode: 'classic',
      difficulty: 'normal',
    });
  });

  it('reads theme and mode, mirroring the legacy variant alias', () => {
    expect(
      resolveTowerDefenseOptions({ theme: 'galaxy', mode: 'marathon' }),
    ).toEqual({
      theme: 'galaxy',
      variant: 'galaxy',
      mode: 'marathon',
      difficulty: 'normal',
    });
  });

  it('falls back to the legacy variant field for older rooms', () => {
    expect(resolveTowerDefenseOptions({ variant: 'egypt' }).theme).toBe(
      'egypt',
    );
  });

  it('ignores an unknown mode', () => {
    expect(resolveTowerDefenseOptions({ mode: 'forever' }).mode).toBe(
      'classic',
    );
  });

  it('reads the difficulty and the endless mode, ignoring unknown levels', () => {
    const r = resolveTowerDefenseOptions({
      mode: 'endless',
      difficulty: 'hard',
    });
    expect(r.mode).toBe('endless');
    expect(r.difficulty).toBe('hard');
    expect(
      resolveTowerDefenseOptions({ difficulty: 'insane' }).difficulty,
    ).toBe('normal');
  });
});
