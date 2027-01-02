'use client';

import { useState } from 'react';
import { bestRunKey, recordRun } from '../lib/bestRuns';
import { wavesSurvived, type BestRunInfo } from '../lib/resultStats';
import type { TowerDefenseClientState } from '../types';

/**
 * Saves the finished run as the personal best for its mode and difficulty
 * when it beats the stored one (kept in this browser), and reports the best
 * for the result screen. Recorded once per finished game.
 */
export function useBestRun(
  snapshot: TowerDefenseClientState | null,
  isGameOver: boolean,
): BestRunInfo | null {
  const [recorded, setRecorded] = useState<BestRunInfo | null>(null);
  const [seenKey, setSeenKey] = useState<string | null>(null);

  if (snapshot && isGameOver) {
    const key = `${bestRunKey(
      snapshot.options.mode,
      snapshot.options.difficulty ?? 'normal',
    )}:${snapshot.lastWave?.wave ?? 0}:${snapshot.result}`;
    if (key !== seenKey) {
      setSeenKey(key);
      const kills =
        snapshot.enemiesDefeated ??
        snapshot.players.reduce((sum, p) => sum + p.kills, 0);
      const result = recordRun(
        bestRunKey(
          snapshot.options.mode,
          snapshot.options.difficulty ?? 'normal',
        ),
        { waves: wavesSurvived(snapshot), kills },
      );
      setRecorded(
        result.best
          ? { waves: result.best.waves, isNew: result.isNewBest }
          : null,
      );
    }
  }
  return isGameOver ? recorded : null;
}
