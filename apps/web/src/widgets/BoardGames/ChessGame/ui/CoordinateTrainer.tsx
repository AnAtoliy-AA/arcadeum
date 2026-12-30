'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useBoardKeyboardNavigation } from '@/shared/lib/a11y';
import type { File, Rank } from '@arcadeum/games-core/games/chess/chess.types';
import {
  FILES,
  PIECE_SYMBOLS,
} from '@arcadeum/games-core/games/chess/chess.constants';

type Mode = 'findSquare' | 'nameSquare';
type Phase = 'menu' | 'playing' | 'gameover';

const DURATION = 30;

function randomSquare(): { file: File; rank: Rank } {
  return {
    file: FILES[Math.floor(Math.random() * 8)] as File,
    rank: (Math.floor(Math.random() * 8) + 1) as Rank,
  };
}

interface TrainerSquareProps {
  square: string;
  bgClass: string;
  /** Buttons in "find the square" mode; plain cells while naming. */
  interactive: boolean;
  piece?: { type: string; color: string };
  focusProps: Record<string, unknown>;
  onSelect: () => void;
}

function TrainerSquare({
  square,
  bgClass,
  interactive,
  piece,
  focusProps,
  onSelect,
}: TrainerSquareProps) {
  const content = piece ? (
    <span className="text-[min(5vmin,2.5rem)] leading-none select-none opacity-60">
      {
        PIECE_SYMBOLS[piece.type as keyof typeof PIECE_SYMBOLS][
          piece.color as 'white' | 'black'
        ]
      }
    </span>
  ) : null;
  const className = `flex items-center justify-center aspect-square ${bgClass}`;
  if (!interactive) return <div className={className}>{content}</div>;
  return (
    <button
      type="button"
      role="gridcell"
      aria-label={square}
      className={className}
      onClick={onSelect}
      {...focusProps}
    >
      {content}
    </button>
  );
}

const DEFAULT_DEMO_PIECES: ReadonlyArray<
  [string, { type: string; color: 'white' | 'black' }]
> = [
  ['a1', { type: 'rook', color: 'white' }],
  ['c1', { type: 'bishop', color: 'white' }],
  ['e1', { type: 'king', color: 'white' }],
  ['f1', { type: 'bishop', color: 'white' }],
  ['h1', { type: 'rook', color: 'white' }],
  ['a2', { type: 'pawn', color: 'white' }],
  ['b2', { type: 'pawn', color: 'white' }],
  ['c2', { type: 'pawn', color: 'white' }],
  ['d4', { type: 'pawn', color: 'white' }],
  ['e4', { type: 'pawn', color: 'white' }],
  ['f3', { type: 'knight', color: 'white' }],
  ['c3', { type: 'knight', color: 'white' }],
  ['a7', { type: 'pawn', color: 'black' }],
  ['b7', { type: 'pawn', color: 'black' }],
  ['c7', { type: 'pawn', color: 'black' }],
  ['e5', { type: 'pawn', color: 'black' }],
  ['c6', { type: 'knight', color: 'black' }],
  ['f6', { type: 'knight', color: 'black' }],
  ['c5', { type: 'bishop', color: 'black' }],
  ['e8', { type: 'king', color: 'black' }],
];

export function CoordinateTrainer() {
  const [phase, setPhase] = useState<Phase>('menu');
  const [mode, setMode] = useState<Mode>('findSquare');
  const [flipBoard, setFlipBoard] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [targetSquare, setTargetSquare] = useState<{
    file: File;
    rank: Rank;
  } | null>(null);
  const [highlightSquare, setHighlightSquare] = useState<{
    file: File;
    rank: Rank;
  } | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [boardPieces] = useState<Map<string, { type: string; color: string }>>(
    () => new Map(DEFAULT_DEMO_PIECES),
  );
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const ranks: Rank[] = flipBoard
    ? [1, 2, 3, 4, 5, 6, 7, 8]
    : [8, 7, 6, 5, 4, 3, 2, 1];
  const files: File[] = flipBoard
    ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
    : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const nextTarget = useCallback(() => {
    const sq = randomSquare();
    setTargetSquare(sq);
    setHighlightSquare(null);
    setIsCorrect(null);
    setNameInput('');
  }, []);

  const startGame = useCallback((selectedMode: Mode) => {
    setMode(selectedMode);
    setPhase('playing');
    setScore(0);
    setStreak(0);
    setTimeLeft(DURATION);
    const sq = randomSquare();
    setTargetSquare(sq);
    setHighlightSquare(null);
    setIsCorrect(null);
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          setPhase('gameover');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return stopTimer;
  }, [phase, stopTimer]);

  const handleSquareClick = useCallback(
    (file: File, rank: Rank) => {
      // Ignore input while the feedback for the last answer is showing, so one
      // correct square cannot be clicked repeatedly for extra points.
      if (
        phase !== 'playing' ||
        mode !== 'findSquare' ||
        !targetSquare ||
        isCorrect !== null
      )
        return;
      const correct = file === targetSquare.file && rank === targetSquare.rank;
      setIsCorrect(correct);
      setHighlightSquare({ file, rank });
      if (correct) {
        setScore((s) => s + 1);
        setStreak((s) => {
          const n = s + 1;
          if (n > bestStreak) setBestStreak(n);
          return n;
        });
      } else {
        setStreak(0);
      }
    },
    [phase, mode, targetSquare, isCorrect, bestStreak],
  );

  const handleNameSubmit = useCallback(
    (name: string) => {
      if (
        phase !== 'playing' ||
        mode !== 'nameSquare' ||
        !targetSquare ||
        isCorrect !== null
      )
        return;
      const clean = name.trim().toLowerCase();
      const correct = clean === `${targetSquare.file}${targetSquare.rank}`;
      setIsCorrect(correct);
      setHighlightSquare(targetSquare);
      if (correct) {
        setScore((s) => s + 1);
        setStreak((s) => {
          const n = s + 1;
          if (n > bestStreak) setBestStreak(n);
          return n;
        });
      } else {
        setStreak(0);
      }
    },
    [phase, mode, targetSquare, isCorrect, bestStreak],
  );

  useEffect(() => {
    if (phase === 'playing' && mode === 'nameSquare' && targetSquare) {
      nameInputRef.current?.focus();
    }
  }, [phase, mode, targetSquare]);

  const handleNameKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNameSubmit(nameInput);
      }
    },
    [nameInput, handleNameSubmit],
  );

  const { t } = useTranslation();

  // Show the answer's feedback briefly, then move on. The cleanup cancels the
  // pending step when the round ends, restarts or the component unmounts.
  useEffect(() => {
    if (phase !== 'playing' || isCorrect === null) return;
    const id = setTimeout(nextTarget, isCorrect ? 300 : 600);
    return () => clearTimeout(id);
  }, [phase, isCorrect, nextTarget]);

  const { gridProps, getCellProps } = useBoardKeyboardNavigation({
    rows: 8,
    cols: 8,
    disabled: phase !== 'playing' || mode !== 'findSquare',
    onActivate: ({ row, col }) => handleSquareClick(files[col], ranks[row]),
  });

  if (phase === 'menu') {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[var(--text)] mb-2">
            {t('games.chess_v1.tools.trainerTitle')}
          </h2>
          <p className="text-sm text-[var(--textSecondary)] max-w-md">
            {t('games.chess_v1.tools.trainerIntro')}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => startGame('findSquare')}
            className="px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition-opacity"
          >
            {t('games.chess_v1.tools.findSquare')}
          </button>
          <button
            onClick={() => startGame('nameSquare')}
            className="px-6 py-3 rounded-xl bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--text)] font-semibold hover:bg-[var(--backgroundHover)] transition-colors"
          >
            {t('games.chess_v1.tools.nameSquare')}
          </button>
        </div>

        <div className="flex gap-3 text-xs text-[var(--textSecondary)]">
          <button
            onClick={() => setFlipBoard((f) => !f)}
            className="px-3 py-1.5 rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] hover:text-[var(--color)] transition-colors"
          >
            {flipBoard
              ? t('games.chess_v1.tools.whitePerspective')
              : t('games.chess_v1.tools.blackPerspective')}
          </button>
        </div>

        <div className="w-full max-w-[400px] aspect-square rounded-xl overflow-hidden border-2 border-[rgba(255,255,255,0.1)]">
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {ranks.map((rank) =>
              files.map((file) => {
                const rowIdx = 8 - rank;
                const colIdx = FILES.indexOf(file);
                const isLight = (rowIdx + colIdx) % 2 === 0;
                const piece = boardPieces.get(`${file}${rank}`);
                return (
                  <div
                    key={`${file}-${rank}`}
                    className={`flex items-center justify-center aspect-square ${isLight ? 'bg-[#e8d5b5]' : 'bg-[#a97d50]'}`}
                  >
                    {piece && (
                      <span className="text-[min(5vmin,2.5rem)] leading-none select-none opacity-60">
                        {
                          PIECE_SYMBOLS[
                            piece.type as keyof typeof PIECE_SYMBOLS
                          ][piece.color as 'white' | 'black']
                        }
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="flex flex-col items-center gap-6 py-12">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[var(--text)] mb-2">
            {t('games.chess_v1.tools.timesUp')}
          </h2>
          <p className="text-sm text-[var(--textSecondary)]">
            {mode === 'findSquare'
              ? t('games.chess_v1.tools.findSquare')
              : t('games.chess_v1.tools.nameSquare')}
          </p>
        </div>

        <div className="flex gap-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--primaryFg)]">
              {score}
            </div>
            <div className="text-xs text-[var(--textSecondary)]">
              {t('games.chess_v1.tools.score')}
            </div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[var(--color)]">
              {bestStreak}
            </div>
            <div className="text-xs text-[var(--textSecondary)]">
              {t('games.chess_v1.tools.bestStreak')}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => startGame(mode)}
            className="px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold hover:opacity-90 transition-opacity"
          >
            {t('games.chess_v1.tools.playAgain')}
          </button>
          <button
            onClick={() => setPhase('menu')}
            className="px-6 py-3 rounded-xl bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--text)] font-semibold hover:bg-[var(--backgroundHover)] transition-colors"
          >
            {t('games.chess_v1.tools.backToMenu')}
          </button>
        </div>
      </div>
    );
  }

  const promptText =
    mode === 'findSquare'
      ? t('games.chess_v1.tools.findPrompt', {
          square: `${targetSquare?.file}${targetSquare?.rank}`,
        })
      : t('games.chess_v1.tools.namePrompt');

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="flex items-center justify-between w-full max-w-[400px]">
        <button
          onClick={() => {
            stopTimer();
            setPhase('menu');
          }}
          className="px-3 py-1.5 text-xs rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--textSecondary)] hover:text-[var(--color)] transition-colors"
        >
          {t('games.chess_v1.tools.quit')}
        </button>
        <div className="flex items-center gap-4">
          <div className="text-sm font-semibold text-[var(--text)]">
            {score}
          </div>
          <div
            className={`text-sm font-bold ${timeLeft <= 5 ? 'text-red-400' : 'text-[var(--textSecondary)]'}`}
          >
            {t('games.chess_v1.tools.secondsShort', { count: timeLeft })}
          </div>
          <div className="text-xs text-[var(--textSecondary)]">🔥 {streak}</div>
        </div>
      </div>

      <div
        role="status"
        className={`text-lg font-bold ${isCorrect === true ? 'text-green-400' : isCorrect === false ? 'text-red-400' : 'text-[var(--text)]'}`}
      >
        {promptText}
        <span className="sr-only">
          {isCorrect === true
            ? ` ${t('games.chess_v1.tools.correct')}`
            : isCorrect === false
              ? ` ${t('games.chess_v1.tools.incorrect')}`
              : ''}
        </span>
      </div>

      {mode === 'nameSquare' && (
        <input
          ref={nameInputRef}
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={handleNameKeyDown}
          className="w-full max-w-[200px] px-4 py-2 text-center text-lg font-mono rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
          placeholder={t('games.chess_v1.tools.namePlaceholder')}
          aria-label={t('games.chess_v1.tools.namePrompt')}
          autoComplete="off"
          autoFocus
        />
      )}

      <div className="w-full max-w-[400px] aspect-square rounded-xl overflow-hidden border-2 border-[rgba(255,255,255,0.1)] shadow-2xl">
        <div
          className="grid grid-cols-8 grid-rows-8 w-full h-full"
          role={mode === 'findSquare' ? 'grid' : undefined}
          {...gridProps}
        >
          {ranks.map((rank, rowIndex) =>
            files.map((file, colIndex) => {
              const rowIdx = 8 - rank;
              const colIdx = FILES.indexOf(file);
              const isLight = (rowIdx + colIdx) % 2 === 0;
              const isTarget =
                targetSquare?.file === file && targetSquare?.rank === rank;
              const isHighlighted =
                highlightSquare?.file === file &&
                highlightSquare?.rank === rank;
              const piece = boardPieces.get(`${file}${rank}`);

              let bgClass = isLight ? 'bg-[#e8d5b5]' : 'bg-[#a97d50]';
              if (mode === 'findSquare' && isTarget)
                bgClass = 'bg-emerald-500/50';
              if (isHighlighted && isCorrect === false)
                bgClass = 'bg-red-500/50';
              if (isHighlighted && isCorrect === true)
                bgClass = 'bg-emerald-500/50';

              return (
                <TrainerSquare
                  key={`${file}-${rank}`}
                  square={`${file}${rank}`}
                  bgClass={bgClass}
                  interactive={mode === 'findSquare'}
                  piece={piece}
                  focusProps={getCellProps(rowIndex, colIndex)}
                  onSelect={() => handleSquareClick(file, rank)}
                />
              );
            }),
          )}
        </div>
      </div>

      <div className="flex gap-1 text-[10px] text-[var(--textSecondary)] opacity-85">
        {files.map((f) => (
          <span key={f} className="w-8 text-center">
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}
