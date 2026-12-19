'use client';

import { useCallback, useEffect, useState } from 'react';
import { simulateWave } from '@arcadeum/games-core/games/tower-defense/tower-defense.sim';
import {
  REPLAY_FAST_FRAME_MS,
  REPLAY_FAST_THRESHOLD,
  REPLAY_FRAME_MS,
} from '../lib/constants';
import type { Tower, WaveFrame, WaveReport } from '../types';

interface ActiveReplay {
  wave: number;
  frames: WaveFrame[];
  towers: Tower[];
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Animates the wave the server just resolved. The simulation is deterministic
 * and shared with the backend (`@arcadeum/games-core`), so the client replays
 * the exact same frames from the report's tower snapshot instead of receiving
 * them over the socket.
 *
 * A wave already present when the widget mounts (reconnect, spectator join)
 * is never replayed; only waves that arrive afterwards are.
 */
export function useWaveReplay(report: WaveReport | null) {
  const [seenWave, setSeenWave] = useState(report?.wave ?? 0);
  const [active, setActive] = useState<ActiveReplay | null>(null);
  const [index, setIndex] = useState(0);

  // Derive the replay during render when a new wave report arrives.
  if (report && report.wave > seenWave) {
    setSeenWave(report.wave);
    if (!prefersReducedMotion()) {
      const sim = simulateWave(report.towers, report.wave, {
        mode: report.mode,
        playerCount: report.playerCount,
      });
      setActive({
        wave: report.wave,
        frames: sim.frames,
        towers: report.towers,
      });
      setIndex(0);
    }
  }

  const frameCount = active?.frames.length ?? 0;
  useEffect(() => {
    if (!active) return;
    const ms =
      frameCount > REPLAY_FAST_THRESHOLD
        ? REPLAY_FAST_FRAME_MS
        : REPLAY_FRAME_MS;
    const id = window.setInterval(() => {
      setIndex((i) => i + 1);
    }, ms);
    return () => window.clearInterval(id);
  }, [active, frameCount]);

  const finished = !!active && index >= frameCount;
  useEffect(() => {
    if (!finished) return;
    const id = window.setTimeout(() => setActive(null), 0);
    return () => window.clearTimeout(id);
  }, [finished]);

  const skip = useCallback(() => setActive(null), []);

  const frame = active && !finished ? (active.frames[index] ?? null) : null;
  return {
    replaying: !!active && !finished,
    wave: active?.wave ?? null,
    /** Towers as they stood when the replayed wave started. */
    towers: active && !finished ? active.towers : null,
    frame,
    progress: frameCount > 0 ? Math.min(1, index / frameCount) : 0,
    skip,
  };
}
