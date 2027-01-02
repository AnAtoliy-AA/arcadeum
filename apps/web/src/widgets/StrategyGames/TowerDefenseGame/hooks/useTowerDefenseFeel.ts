'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { waveComposition } from '@arcadeum/games-core/games/tower-defense/tower-defense.sim';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { playTdSound } from '../lib/sfx';
import type { useWaveReplay } from './useWaveReplay';

const HINT_STORAGE_KEY = 'arcadeum:td:hint-seen';
const BANNER_STEPS = 14;
const NOTICE_MS = 2500;

const waveHasBoss = (wave: number) => waveComposition(wave).includes('boss');

function readHintSeen(): boolean {
  try {
    return window.localStorage.getItem(HINT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

interface Options {
  replay: ReturnType<typeof useWaveReplay>;
  result: 'victory' | 'defeat' | null;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

/**
 * Small "game feel" pieces of the widget: a timed notice for invalid moves,
 * the wave banner, sound cues for wave start and the result, and the
 * first-game hint (dismissal is remembered per browser).
 */
export function useTowerDefenseFeel({ replay, result, t }: Options) {
  const [notice, setNotice] = useState<string | null>(null);
  // The widget renders only after room data arrives (client side), so reading
  // storage in the initializer cannot cause a hydration mismatch.
  const [hintSeen, setHintSeen] = useState(() =>
    typeof window === 'undefined' ? true : readHintSeen(),
  );
  const [hintRulesOpen, setHintRulesOpen] = useState(false);

  const dismissHint = useCallback(() => {
    setHintSeen(true);
    try {
      window.localStorage.setItem(HINT_STORAGE_KEY, '1');
    } catch {
      // Storage can be blocked; the hint just stays hidden for this visit.
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(id);
  }, [notice]);

  const handleInvalidCell = useCallback(() => {
    playTdSound('error');
    setNotice(t('games.tower_defense_v1.game.invalidTile'));
  }, [t]);

  const bannerText =
    replay.replaying &&
    replay.wave !== null &&
    (replay.frame?.step ?? BANNER_STEPS) < BANNER_STEPS
      ? t(
          waveHasBoss(replay.wave)
            ? 'games.tower_defense_v1.game.bannerBoss'
            : 'games.tower_defense_v1.game.banner',
          { wave: replay.wave },
        )
      : null;

  const wasReplaying = useRef(false);
  useEffect(() => {
    if (replay.replaying && !wasReplaying.current) playTdSound('wave');
    wasReplaying.current = replay.replaying;
  }, [replay.replaying]);

  const resultSound = useRef<string | null>(null);
  useEffect(() => {
    if (result && resultSound.current !== result && !replay.replaying) {
      resultSound.current = result;
      playTdSound(result === 'victory' ? 'win' : 'lose');
    }
  }, [result, replay.replaying]);

  return {
    notice,
    setNotice,
    bannerText,
    hintSeen,
    dismissHint,
    hintRulesOpen,
    setHintRulesOpen,
    handleInvalidCell,
  };
}
