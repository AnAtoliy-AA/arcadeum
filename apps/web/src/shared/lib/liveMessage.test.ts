import { describe, expect, it } from 'vitest';
import { nextLiveMessage } from './liveMessage';

describe('nextLiveMessage', () => {
  it('returns a different message unchanged', () => {
    expect(nextLiveMessage('a', 'b')).toBe('b');
    expect(nextLiveMessage('', 'b')).toBe('b');
  });

  it('alternates an invisible suffix for a repeated message', () => {
    const first = nextLiveMessage('', 'Slid left');
    const second = nextLiveMessage(first, 'Slid left');
    const third = nextLiveMessage(second, 'Slid left');
    expect(second).not.toBe(first);
    expect(third).not.toBe(second);
    expect(second.replace('​', '')).toBe('Slid left');
    expect(third.replace('​', '')).toBe('Slid left');
  });

  it('returns empty for an empty message', () => {
    expect(nextLiveMessage('x', '')).toBe('');
  });
});
