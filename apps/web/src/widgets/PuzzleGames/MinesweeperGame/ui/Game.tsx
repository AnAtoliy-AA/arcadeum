'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Select } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TranslationKey } from '@/shared/i18n/useTranslation';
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
import { MinesweeperThemeProvider } from '../lib/MinesweeperThemeContext';
import { useMinesweeperStore } from '../store/minesweeperStore';
import type { Difficulty } from '../types';
import { useMinesweeperAnnouncement } from '../hooks/useMinesweeperAnnouncement';
import { MinesweeperBoard } from './MinesweeperBoard';
import { LiveRegion } from '@/shared/lib/a11y';
import { MinesweeperMilestoneToast } from './MinesweeperMilestoneToast';

const DIFFICULTY_OPTIONS: Array<{ value: Difficulty }> = [
  { value: 'beginner' },
  { value: 'intermediate' },
  { value: 'expert' },
];

const DIFFICULTY_MAX_WIDTH: Record<Difficulty, string> = {
  beginner: 'max-w-4xl xl:max-w-5xl',
  intermediate: 'max-w-5xl xl:max-w-6xl',
  expert: 'max-w-6xl xl:max-w-7xl 2xl:max-w-[1500px]',
};

function formatDigits(num: number): string {
  const clamped = Math.max(0, Math.min(999, num));
  return String(clamped).padStart(3, '0');
}

export default function MinesweeperGame() {
  useTrackSoloGameStarted('minesweeper_v1');
  const { themeId } = useSoloTheme('minesweeper_v1');
  return (
    <MinesweeperThemeProvider variant={themeId}>
      <MinesweeperTable />
    </MinesweeperThemeProvider>
  );
}

function MinesweeperTable() {
  const { t } = useTranslation();
  const { themeId } = useSoloTheme('minesweeper_v1');
  const game = useMinesweeperStore((state) => state.game);
  const finished = useMinesweeperStore((state) => state.finished);
  const startedAt = useMinesweeperStore((state) => state.startedAt);
  const finishedAt = useMinesweeperStore((state) => state.finishedAt);
  const reveal = useMinesweeperStore((state) => state.reveal);
  const flag = useMinesweeperStore((state) => state.flag);
  const changeDifficulty = useMinesweeperStore(
    (state) => state.changeDifficulty,
  );
  const newGame = useMinesweeperStore((state) => state.newGame);
  const undo = useMinesweeperStore((state) => state.undo);
  const activeMilestone = useMinesweeperStore((state) => state.activeMilestone);
  const dismissMilestone = useMinesweeperStore(
    (state) => state.dismissMilestone,
  );
  const canUndo = useMinesweeperStore(
    (state) =>
      state.history.length > 0 &&
      state.startedAt !== null &&
      state.finishedAt === null &&
      state.game.status === 'playing',
  );

  const announcement = useMinesweeperAnnouncement(game);
  const [flagMode, setFlagMode] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const { play } = useGameSound('minesweeper_v1');

  const personalBests = useMinesweeperStore((state) => state.personalBests);
  const personalBestsNf = useMinesweeperStore((state) => state.personalBestsNf);
  const flaglessMode = useMinesweeperStore((state) => state.flaglessMode);
  const toggleFlaglessMode = useMinesweeperStore(
    (state) => state.toggleFlaglessMode,
  );
  const currentPb = personalBests?.[game.difficulty] ?? null;
  const currentPbNf = personalBestsNf?.[game.difficulty] ?? null;
  const totalSafe = game.width * game.height - game.mineCount;
  const remainingSafe = Math.max(0, totalSafe - game.revealedCount);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'r' || event.key === 'R') {
        if (
          event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        event.preventDefault();
        newGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [newGame]);

  const prevStatusRef = useRef(game.status);
  useEffect(() => {
    if (game.status === 'lost' && prevStatusRef.current !== 'lost') {
      play('explode');
    }
    prevStatusRef.current = game.status;
  }, [game.status, play]);

  const isRunning = startedAt !== null && finishedAt === null;
  const isGameOver = game.status === 'won' || game.status === 'lost';
  const minesLeft = Math.max(game.mineCount - game.flagCount, 0);
  const pause = useSoloPause(isRunning, finishedAt);
  const timer = useSoloTimer(isRunning, startedAt ?? 0, pause.isPaused);
  const elapsedSeconds =
    finished?.durationSeconds ??
    (startedAt !== null ? Math.floor(timer.elapsedMs / 1000) : 0);

  const handleReveal = useCallback(
    (index: number) => {
      if (game.status !== 'playing') return;
      play('reveal');
      reveal(index);
    },
    [reveal, game.status, play],
  );

  const handleFlag = useCallback(
    (index: number) => {
      if (game.status !== 'playing') return;
      play('flag');
      flag(index);
    },
    [flag, game.status, play],
  );

  const faceIcon =
    game.status === 'won'
      ? '😎'
      : game.status === 'lost'
        ? '😵'
        : isPressing
          ? '😮'
          : '😄';

  const stats: GameResultStats | null = useMemo(() => {
    if (!finished) return null;
    return {
      duration:
        finished.durationSeconds !== null
          ? formatDuration(finished.durationSeconds * 1000)
          : undefined,
      customStats: [
        {
          id: 'difficulty',
          label: t('games.minesweeper_v1.hud.difficulty'),
          value: t(
            `games.minesweeper_v1.difficulty.${game.difficulty}` as TranslationKey,
          ),
        },
        {
          id: 'mines',
          label: t('games.minesweeper_v1.hud.mines'),
          value: game.mineCount,
        },
        ...(currentPb !== null
          ? [
              {
                id: 'pb',
                label: t('games.minesweeper_v1.hud.personalBest'),
                value: `${currentPb}s`,
              },
            ]
          : []),
      ],
    };
  }, [finished, game.difficulty, game.mineCount, currentPb, t]);

  const hud = (
    <div className="flex items-center gap-1.5 sm:gap-2.5 px-1 select-none flex-wrap justify-center">
      <div
        className="flex items-center rounded-lg border-2 border-slate-700/80 bg-black/90 px-2 sm:px-2.5 py-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
        title={t('games.minesweeper_v1.hud.mines')}
      >
        <span
          data-testid="minesweeper-mines-left"
          className="font-mono text-sm sm:text-base font-black tracking-widest text-red-500 tabular-nums drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]"
        >
          {formatDigits(minesLeft)}
        </span>
      </div>

      <button
        type="button"
        onClick={newGame}
        aria-label={t('games.minesweeper_v1.hud.newGame')}
        title={t('games.minesweeper_v1.hud.quickResetHint')}
        data-testid="minesweeper-face-button"
        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-base sm:text-lg shadow-md shadow-amber-500/30 transition-transform active:scale-90"
      >
        {faceIcon}
      </button>

      <div
        className="flex items-center rounded-lg border-2 border-slate-700/80 bg-black/90 px-2 sm:px-2.5 py-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
        title={t('games.minesweeper_v1.hud.time')}
      >
        <span
          data-testid="minesweeper-timer"
          className="font-mono text-sm sm:text-base font-black tracking-widest text-red-500 tabular-nums drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]"
        >
          {formatDigits(elapsedSeconds)}
        </span>
      </div>

      <div
        className="flex items-center gap-1 rounded-lg border-2 border-slate-700/80 bg-black/90 px-2 py-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
        title={t('games.minesweeper_v1.hud.safeCells')}
      >
        <span
          data-testid="minesweeper-safe-left"
          className="font-mono text-xs sm:text-sm font-bold text-emerald-400 tabular-nums"
        >
          🛡️ {remainingSafe}
        </span>
      </div>

      {flaglessMode
        ? currentPbNf !== null && (
            <div
              className="flex items-center gap-1 rounded-lg border-2 border-cyan-700/80 bg-black/90 px-2 py-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ring-cyan-400/20"
              title={t('games.minesweeper_v1.hud.personalBestNf')}
            >
              <span
                data-testid="minesweeper-personal-best-nf"
                className="font-mono text-xs sm:text-sm font-bold text-cyan-300 tabular-nums"
              >
                ⚡ NF {currentPbNf}s
              </span>
            </div>
          )
        : currentPb !== null && (
            <div
              className="flex items-center gap-1 rounded-lg border-2 border-slate-700/80 bg-black/90 px-2 py-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
              title={t('games.minesweeper_v1.hud.personalBest')}
            >
              <span
                data-testid="minesweeper-personal-best"
                className="font-mono text-xs sm:text-sm font-bold text-amber-400 tabular-nums"
              >
                ⚡ {currentPb}s
              </span>
            </div>
          )}
    </div>
  );

  const controls = (
    <>
      <div className="flex items-center gap-1 sm:gap-1.5">
        <label
          className="text-xs font-semibold whitespace-nowrap text-[var(--textSecondary)] hidden sm:inline"
          htmlFor="minesweeper-difficulty"
        >
          {t('games.minesweeper_v1.hud.difficulty')}
        </label>
        <Select
          id="minesweeper-difficulty"
          size="sm"
          value={game.difficulty}
          onValueChange={(value) => changeDifficulty(value as Difficulty)}
          options={DIFFICULTY_OPTIONS.map(({ value }) => ({
            value,
            label: t(
              `games.minesweeper_v1.difficulty.${value}` as TranslationKey,
            ),
          }))}
        />
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={toggleFlaglessMode}
        aria-pressed={flaglessMode}
        title={t('games.minesweeper_v1.hud.flaglessModeHint')}
        data-testid="minesweeper-flagless-button"
        className={cx(
          'whitespace-nowrap px-2.5 h-8 text-xs font-semibold rounded-lg transition-colors',
          flaglessMode
            ? 'border-cyan-500/50 bg-cyan-500/25 text-cyan-300 font-bold hover:bg-cyan-500/35 ring-1 ring-cyan-400/40'
            : 'border-[var(--glassBorder)] bg-[var(--backgroundHover)] text-[var(--color)] hover:border-[var(--primary)]/50',
        )}
      >
        ⚡ {t('games.minesweeper_v1.hud.flaglessMode')}
      </Button>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => setFlagMode((mode) => !mode)}
        aria-pressed={flagMode}
        disabled={flaglessMode}
        title={t('games.minesweeper_v1.hud.flagModeHint')}
        className={cx(
          'whitespace-nowrap px-2.5 h-8 text-xs font-semibold rounded-lg transition-colors',
          flagMode
            ? 'border-rose-500/50 bg-rose-500/20 text-rose-400 font-bold hover:bg-rose-500/30 ring-1 ring-rose-500/30'
            : 'border-[var(--glassBorder)] bg-[var(--backgroundHover)] text-[var(--color)] hover:border-[var(--primary)]/50',
          flaglessMode && 'opacity-40 cursor-not-allowed',
        )}
      >
        🚩 {t('games.minesweeper_v1.hud.flagMode')}
      </Button>
    </>
  );

  const actions = (
    <>
      {isGameOver && (
        <SoloActionButton
          variant="results"
          dataTestId="minesweeper-show-results-button"
          icon="🏆"
        >
          {t('games.table.analytics.view') || 'Results'}
        </SoloActionButton>
      )}
      <SoloActionButton onClick={newGame} icon="🔄">
        {t('games.minesweeper_v1.hud.newGame')}
      </SoloActionButton>
    </>
  );

  return (
    <SoloGameContainer
      gameId="minesweeper_v1"
      difficulty={game.difficulty}
      sortBy="durationMs"
      order="asc"
      leaderboardDefaultExpanded={true}
      maxWidthClassName={DIFFICULTY_MAX_WIDTH[game.difficulty] ?? 'max-w-5xl'}
      pause={pause}
      isRunning={isRunning}
      startedAt={startedAt ?? 0}
      finishedAt={finishedAt}
      onNewGame={newGame}
      hud={hud}
      controls={controls}
      actions={actions}
      undo={{ onUndo: undo, canUndo }}
      loadingMessage="games.minesweeper_v1.board.loading"
      modal={{
        result: finished ? (finished.won ? 'victory' : 'defeat') : null,
        gameName: 'Minesweeper',
        rematchLabel: t('games.minesweeper_v1.result.playAgain'),
        theme: themeId,
        stats,
        messages: {
          title: t(
            finished?.won
              ? 'games.minesweeper_v1.result.wonTitle'
              : 'games.minesweeper_v1.result.lostTitle',
          ),
          message: t(
            finished?.won
              ? 'games.minesweeper_v1.result.wonBody'
              : 'games.minesweeper_v1.result.lostBody',
          ),
        },
      }}
    >
      <div className="relative flex w-full flex-col items-center">
        <MinesweeperMilestoneToast
          milestone={activeMilestone}
          onDismiss={dismissMilestone}
        />
        <LiveRegion message={announcement} />
        <MinesweeperBoard
          game={game}
          flagMode={flagMode}
          onReveal={handleReveal}
          onFlag={handleFlag}
          onPressingChange={setIsPressing}
        />
        <p className="mt-2 hidden text-xs text-[var(--textSecondary)] md:block">
          {t('games.minesweeper_v1.a11y.keys')}
        </p>
      </div>
    </SoloGameContainer>
  );
}
