'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
import { LiveRegion } from '@/shared/lib/a11y';
import { nextLiveMessage } from '@/shared/lib/liveMessage';
import { useTrackSoloGameStarted } from '@/shared/analytics/useTrackSoloGameStarted';
import type { GameResultStats } from '@/features/games/ui/GameResultStatsGrid';
import {
  SoloGameContainer,
  formatDuration,
  useSoloTimer,
  useSoloPause,
  SoloActionButton,
} from '@/features/games/ui/SoloGameContainer';
import { useSoloTheme } from '@/features/games/store/soloThemeStore';
import { useGameSound } from '@/shared/lib/game-sounds';
import { Game2048ThemeProvider } from '../lib/Game2048ThemeContext';
import { useGame2048Store } from '../store/game2048Store';
import { describeMove } from '../lib/announcement';
import type { Direction } from '../types';
import { Game2048Board } from './Game2048Board';
import { Game2048MilestoneToast } from './Game2048MilestoneToast';

export default function Game2048() {
  useTrackSoloGameStarted('game_2048_v1');
  const { themeId } = useSoloTheme('game_2048_v1');
  return (
    <Game2048ThemeProvider variant={themeId}>
      <Game2048Table />
    </Game2048ThemeProvider>
  );
}

function Game2048Table() {
  const { t } = useTranslation();
  const { themeId } = useSoloTheme('game_2048_v1');
  const grid = useGame2048Store((state) => state.grid);
  const score = useGame2048Store((state) => state.score);
  const best = useGame2048Store((state) => state.best);
  const finished = useGame2048Store((state) => state.finished);
  const status = useGame2048Store((state) => state.status);
  const keepPlayingFlag = useGame2048Store((state) => state.keepPlayingFlag);
  const startedAt = useGame2048Store((state) => state.startedAt);
  const finishedAt = useGame2048Store((state) => state.finishedAt);
  const move = useGame2048Store((state) => state.move);
  const continuePlaying = useGame2048Store((state) => state.continuePlaying);
  const newGame = useGame2048Store((state) => state.newGame);
  const history = useGame2048Store((state) => state.history);
  const undo = useGame2048Store((state) => state.undo);
  const canUndo = useGame2048Store(
    (state) => state.history.length > 0 && state.finishedAt === null,
  );
  const activeMilestone = useGame2048Store((state) => state.activeMilestone);
  const dismissMilestone = useGame2048Store((state) => state.dismissMilestone);

  const [announcement, setAnnouncement] = useState('');
  const isRunning = finishedAt === null;
  const pause = useSoloPause(isRunning, finishedAt);
  const timer = useSoloTimer(isRunning, startedAt, pause.isPaused);
  const { play } = useGameSound('game_2048_v1');

  const maxTile = useMemo(() => Math.max(0, ...grid), [grid]);

  const stats: GameResultStats | null = useMemo(() => {
    if (!finished) return null;
    return {
      score: finished.score,
      turns: finished.moves,
      duration: formatDuration(finished.durationMs),
      customStats: [
        {
          id: 'best-score',
          label: t('games.game_2048_v1.hud.best'),
          value: best,
        },
        {
          id: 'max-tile',
          label: t('games.game_2048_v1.hud.maxTile'),
          value: maxTile,
        },
      ],
    };
  }, [finished, best, maxTile, t]);

  const handleMove = useCallback(
    (direction: Direction) => {
      if (pause.isPaused || !isRunning) return;
      const before = useGame2048Store.getState();
      const prevScore = before.score;
      const prevMilestone = before.activeMilestone;
      move(direction);
      const after = useGame2048Store.getState();
      const change = describeMove(before, direction, after);
      const message = t(
        `games.game_2048_v1.a11y.${change.key}` as TranslationKey,
        {
          ...change.vars,
          direction: t(
            `games.game_2048_v1.a11y.${change.direction}` as TranslationKey,
          ),
        },
      );
      setAnnouncement((current) => nextLiveMessage(current, message));
      const newScore = after.score;
      const newMilestone = useGame2048Store.getState().activeMilestone;
      if (newMilestone !== null && newMilestone !== prevMilestone) {
        if (newMilestone >= 2048) {
          play('win');
        } else {
          play('merge');
        }
      } else if (newScore > prevScore) {
        play('merge');
      } else {
        play('slide_tile');
      }
    },
    [isRunning, move, pause.isPaused, play, t],
  );

  useEffect(() => {
    const keyMap: Record<string, Direction> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      s: 'down',
      a: 'left',
      d: 'right',
      W: 'up',
      S: 'down',
      A: 'left',
      D: 'right',
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (pause.isPaused || !isRunning) return;
      if (isTextEntryOrPopup(event.target)) return;
      if (event.key === 'z' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        undo();
        return;
      }
      // Browser and screen reader shortcuts (Ctrl+S, Alt+Left, ...) stay theirs.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const direction = keyMap[event.key];
      if (!direction) return;
      event.preventDefault();
      handleMove(direction);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, isRunning, pause.isPaused, undo]);

  const statsItems = [
    {
      id: 'score',
      label: t('games.game_2048_v1.hud.score'),
      value: score,
      icon: '🎯',
      dataTestId: 'game-2048-score',
    },
    {
      id: 'best',
      label: t('games.game_2048_v1.hud.best'),
      value: best,
      icon: '🏆',
      dataTestId: 'game-2048-best',
    },
    {
      id: 'time',
      label: t('games.game_2048_v1.hud.time'),
      value: timer.formatted,
      icon: '⏱️',
      dataTestId: 'game-2048-timer',
    },
    {
      id: 'undos',
      label: t('games.game_2048_v1.hud.undosAvailable'),
      value: history.length,
      icon: '↩️',
      dataTestId: 'game-2048-undos-counter',
    },
  ];

  const actions = (
    <SoloActionButton
      onClick={newGame}
      dataTestId="game-2048-new-game-button"
      icon="🔄"
    >
      {t('games.game_2048_v1.hud.newGame')}
    </SoloActionButton>
  );

  return (
    <SoloGameContainer
      gameId="game_2048_v1"
      difficulty="default"
      sortBy="score"
      order="desc"
      pause={pause}
      isRunning={isRunning}
      startedAt={startedAt}
      finishedAt={finishedAt}
      onNewGame={newGame}
      statsItems={statsItems}
      actions={actions}
      undo={{ onUndo: undo, canUndo }}
      loadingMessage="games.game_2048_v1.board.loading"
      modal={{
        result: finished ? (finished.won ? 'victory' : 'defeat') : null,
        gameName: '2048',
        rematchLabel:
          finished?.won && status !== 'lost' && !keepPlayingFlag
            ? t('games.game_2048_v1.result.finish')
            : t('games.game_2048_v1.result.playAgain'),
        rematchTestId:
          finished?.won && status !== 'lost' && !keepPlayingFlag
            ? 'finish-button'
            : 'rematch-button',
        theme: themeId,
        stats,
        messages: {
          title: t(
            status === 'lost'
              ? 'games.game_2048_v1.result.lostTitle'
              : finished?.won
                ? 'games.game_2048_v1.result.wonTitle'
                : 'games.game_2048_v1.result.lostTitle',
          ),
          message: t(
            status === 'lost'
              ? 'games.game_2048_v1.result.lostBody'
              : finished?.won
                ? 'games.game_2048_v1.result.wonBody'
                : 'games.game_2048_v1.result.lostBody',
          ),
        },
        secondaryAction:
          finished?.won && status !== 'lost' && !keepPlayingFlag
            ? {
                label: t('games.game_2048_v1.result.continue'),
                onClick: continuePlaying,
                testId: 'continue-button',
              }
            : undefined,
        onClose: status === 'won' ? continuePlaying : undefined,
      }}
    >
      <div className="relative flex w-full flex-col items-center">
        <Game2048MilestoneToast
          milestone={activeMilestone}
          onDismiss={dismissMilestone}
        />
        <LiveRegion message={announcement} />
        <Game2048Board grid={grid} onMove={handleMove} />
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-col items-center gap-1 sm:hidden select-none">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <button
              type="button"
              onClick={() => handleMove('up')}
              data-testid="pad-up"
              aria-label={t('games.game_2048_v1.a11y.moveUp')}
              className="absolute top-0 h-10 w-10 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] flex items-center justify-center text-sm font-bold shadow-md motion-safe:active:scale-90 active:bg-[var(--primary)]/25 active:border-[var(--primary)] motion-safe:transition-transform text-[var(--color)] hover:border-[var(--primary)]/50 touch-manipulation"
            >
              ▲
            </button>
            <button
              type="button"
              onClick={() => handleMove('left')}
              data-testid="pad-left"
              aria-label={t('games.game_2048_v1.a11y.moveLeft')}
              className="absolute left-0 h-10 w-10 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] flex items-center justify-center text-sm font-bold shadow-md motion-safe:active:scale-90 active:bg-[var(--primary)]/25 active:border-[var(--primary)] motion-safe:transition-transform text-[var(--color)] hover:border-[var(--primary)]/50 touch-manipulation"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => handleMove('down')}
              data-testid="pad-down"
              aria-label={t('games.game_2048_v1.a11y.moveDown')}
              className="absolute bottom-0 h-10 w-10 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] flex items-center justify-center text-sm font-bold shadow-md motion-safe:active:scale-90 active:bg-[var(--primary)]/25 active:border-[var(--primary)] motion-safe:transition-transform text-[var(--color)] hover:border-[var(--primary)]/50 touch-manipulation"
            >
              ▼
            </button>
            <button
              type="button"
              onClick={() => handleMove('right')}
              data-testid="pad-right"
              aria-label={t('games.game_2048_v1.a11y.moveRight')}
              className="absolute right-0 h-10 w-10 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] flex items-center justify-center text-sm font-bold shadow-md motion-safe:active:scale-90 active:bg-[var(--primary)]/25 active:border-[var(--primary)] motion-safe:transition-transform text-[var(--color)] hover:border-[var(--primary)]/50 touch-manipulation"
            >
              ▶
            </button>
            <div className="h-5 w-5 rounded-full bg-[var(--backgroundHover)] border border-[var(--glassBorder)]" />
          </div>
          <p className="text-center text-xs text-[var(--textSecondary)]">
            {t('games.game_2048_v1.board.controlsHint')}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-[var(--textSecondary)]">
          <div className="flex items-center gap-1">
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              W
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              A
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              S
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              D
            </kbd>
            <span className="px-1 text-[var(--textSecondary)]">
              {t('games.game_2048_v1.a11y.orWord')}
            </span>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              ↑
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              ←
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              ↓
            </kbd>
            <kbd className="rounded border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color)] shadow-sm">
              →
            </kbd>
          </div>
          <span>{t('games.game_2048_v1.a11y.toSlide')}</span>
        </div>
      </div>
    </SoloGameContainer>
  );
}

/** True when the key press belongs to a text field, listbox, menu or dialog. */
function isTextEntryOrPopup(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return true;
  return (
    target.closest('[role="dialog"], [role="listbox"], [role="menu"]') !== null
  );
}
