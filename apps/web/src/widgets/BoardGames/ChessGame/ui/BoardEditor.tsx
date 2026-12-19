'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type {
  File,
  Rank,
  Board,
} from '@arcadeum/games-core/games/chess/chess.types';
import type {
  PieceType,
  PieceColor,
} from '@arcadeum/games-core/games/chess/chess.constants';
import {
  FILES,
  PIECE_SYMBOLS,
} from '@arcadeum/games-core/games/chess/chess.constants';
import { parseFen } from '@arcadeum/games-core/games/chess/chess.board';
import { INITIAL_FEN } from '../lib/fen-state';
import {
  PIECE_PALETTE,
  PRESET_POSITIONS,
  boardToFen,
  parseEditorFen,
} from '../lib/board-editor';

export function BoardEditor() {
  const { t } = useTranslation();
  const fenInputId = useId();
  const fenOutputId = useId();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle',
  );
  const copyTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );
  const [board, setBoard] = useState<Board>(() => parseFen(INITIAL_FEN));
  const [turn, setTurn] = useState<PieceColor>('white');
  const [castling, setCastling] = useState<Record<string, boolean>>({
    whiteKingSide: true,
    whiteQueenSide: true,
    blackKingSide: true,
    blackQueenSide: true,
  });
  const [ep, setEp] = useState('-');
  const [selectedPalettePiece, setSelectedPalettePiece] = useState<{
    type: PieceType;
    color: PieceColor;
  } | null>(null);
  const [eraseMode, setEraseMode] = useState(false);
  const [fenOutput, setFenOutput] = useState(INITIAL_FEN);
  const [fenInput, setFenInput] = useState(INITIAL_FEN);
  const [flipBoard, setFlipBoard] = useState(false);

  const updateBoard = useCallback(
    (newBoard: Board) => {
      setBoard(newBoard);
      setFenOutput(boardToFen(newBoard, turn, castling, ep));
    },
    [turn, castling, ep],
  );

  const handleSquareClick = useCallback(
    (file: File, rank: Rank) => {
      const rowIdx = 8 - rank;
      const colIdx = FILES.indexOf(file);
      const newBoard = board.map((r) => r.map((p) => (p ? { ...p } : null)));

      if (eraseMode) {
        newBoard[rowIdx][colIdx] = null;
        updateBoard(newBoard);
        return;
      }

      if (selectedPalettePiece) {
        newBoard[rowIdx][colIdx] = { ...selectedPalettePiece };
        updateBoard(newBoard);
        return;
      }

      const piece = newBoard[rowIdx][colIdx];
      if (piece) {
        newBoard[rowIdx][colIdx] = null;
        updateBoard(newBoard);
      }
    },
    [board, selectedPalettePiece, eraseMode, updateBoard],
  );

  const pieceLabel = (color: PieceColor, type: PieceType) =>
    `${
      color === 'white'
        ? t('games.chess_v1.status.white')
        : t('games.chess_v1.status.black')
    } ${t(`games.chess_v1.board.pieces.${type}`)}`;

  const copyFen = useCallback(() => {
    const done = (next: 'copied' | 'failed') => {
      setCopyState(next);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopyState('idle'), 2000);
    };
    if (!navigator.clipboard) {
      done('failed');
      return;
    }
    navigator.clipboard.writeText(fenOutput).then(
      () => done('copied'),
      () => done('failed'),
    );
  }, [fenOutput]);

  const loadPreset = useCallback((fen: string) => {
    const parsed = parseEditorFen(fen);
    if (parsed) {
      setBoard(parsed.board);
      setTurn(parsed.turn);
      setCastling(parsed.castling);
      setEp(parsed.ep);
      setFenOutput(fen);
      setFenInput(fen);
      setSelectedPalettePiece(null);
      setEraseMode(false);
    }
  }, []);

  const loadFenInput = useCallback(() => {
    const parsed = parseEditorFen(fenInput);
    if (parsed) {
      setBoard(parsed.board);
      setTurn(parsed.turn);
      setCastling(parsed.castling);
      setEp(parsed.ep);
      setFenOutput(fenInput);
      setSelectedPalettePiece(null);
      setEraseMode(false);
    }
  }, [fenInput]);

  const clearBoard = useCallback(() => {
    const empty: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
    setBoard(empty);
    setTurn('white');
    setCastling({
      whiteKingSide: false,
      whiteQueenSide: false,
      blackKingSide: false,
      blackQueenSide: false,
    });
    setEp('-');
    setFenOutput(
      boardToFen(
        empty,
        'white',
        {
          whiteKingSide: false,
          whiteQueenSide: false,
          blackKingSide: false,
          blackQueenSide: false,
        },
        '-',
      ),
    );
    setSelectedPalettePiece(null);
    setEraseMode(false);
  }, []);

  const ranks: Rank[] = flipBoard
    ? [1, 2, 3, 4, 5, 6, 7, 8]
    : [8, 7, 6, 5, 4, 3, 2, 1];
  const files: File[] = flipBoard
    ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
    : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  return (
    <div className="flex flex-col lg:flex-row gap-4 w-full max-w-[1100px] mx-auto p-4">
      <div className="flex flex-col gap-3 flex-none lg:w-[min(60vmin,480px)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text)]">
            {t('games.chess_v1.tools.editorTitle')}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFlipBoard((f) => !f)}
              className="px-3 py-1.5 text-xs rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--textSecondary)] hover:text-[var(--color)] transition-colors"
            >
              {t('games.chess_v1.tools.editorFlip')}
            </button>
            <button
              type="button"
              onClick={clearBoard}
              className="px-3 py-1.5 text-xs rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--textSecondary)] hover:text-[var(--color)] transition-colors"
            >
              {t('games.chess_v1.tools.editorClear')}
            </button>
          </div>
        </div>

        <div
          className="flex gap-1 items-stretch"
          style={{ maxWidth: 'min(60vmin, 480px)' }}
        >
          <div className="flex flex-col justify-between py-1 text-[10px] text-[var(--textSecondary)] opacity-85 w-4 text-center">
            {ranks.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>
          <div className="flex-1">
            <div
              className="w-full rounded-xl overflow-hidden border-2 border-[rgba(255,255,255,0.1)] shadow-2xl"
              style={{ aspectRatio: '1 / 1' }}
            >
              <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
                {ranks.map((rank) =>
                  files.map((file) => {
                    const rowIdx = 8 - rank;
                    const colIdx = FILES.indexOf(file);
                    const piece = board[rowIdx][colIdx];
                    const isLight = (rowIdx + colIdx) % 2 === 0;
                    return (
                      <div
                        key={`${file}-${rank}`}
                        className="flex items-center justify-center cursor-pointer relative hover:brightness-110 transition-all"
                        style={{
                          backgroundColor: isLight ? '#e8d5b5' : '#a97d50',
                          aspectRatio: '1 / 1',
                        }}
                        onClick={() => handleSquareClick(file, rank)}
                      >
                        {piece && (
                          <span className="text-[min(7vmin,3.5rem)] leading-none select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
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
        </div>

        <div className="p-2 rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)]">
          <div className="text-[10px] font-semibold text-[var(--textSecondary)] mb-1.5">
            {t('games.chess_v1.tools.paletteTitle')}
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                setSelectedPalettePiece(null);
                setEraseMode(!eraseMode);
              }}
              className={`w-10 h-10 flex items-center justify-center rounded-lg text-lg transition-all ${eraseMode ? 'bg-red-500/30 ring-2 ring-red-400' : 'bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)]'}`}
              title={t('games.chess_v1.tools.erase')}
              aria-label={t('games.chess_v1.tools.erase')}
              aria-pressed={eraseMode}
            >
              ✕
            </button>
            {PIECE_PALETTE.map(({ type, color }) => (
              <button
                type="button"
                key={`${color}-${type}`}
                onClick={() => {
                  setSelectedPalettePiece({ type, color });
                  setEraseMode(false);
                }}
                className={`w-10 h-10 flex items-center justify-center rounded-lg text-xl transition-all ${selectedPalettePiece?.type === type && selectedPalettePiece?.color === color ? 'bg-[var(--primary)]/30 ring-2 ring-[var(--primary)]' : 'bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)]'}`}
                title={pieceLabel(color, type)}
                aria-label={pieceLabel(color, type)}
                aria-pressed={
                  selectedPalettePiece?.type === type &&
                  selectedPalettePiece?.color === color
                }
              >
                {
                  PIECE_SYMBOLS[type as keyof typeof PIECE_SYMBOLS][
                    color as 'white' | 'black'
                  ]
                }
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div>
          <label
            htmlFor={fenInputId}
            className="block text-xs font-semibold text-[var(--textSecondary)] mb-1"
          >
            {t('games.chess_v1.tools.fenInput')}
          </label>
          <div className="flex gap-2">
            <input
              id={fenInputId}
              type="text"
              value={fenInput}
              onChange={(e) => setFenInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-mono rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              placeholder={t('games.chess_v1.controls.fenPlaceholder')}
            />
            <button
              type="button"
              onClick={loadFenInput}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--primary)] text-white hover:opacity-90 transition-opacity"
            >
              {t('games.chess_v1.controls.fenLoad')}
            </button>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)]">
          <div className="text-xs font-semibold text-[var(--textSecondary)] mb-2">
            {t('games.chess_v1.tools.options')}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--textSecondary)] w-20">
                {t('games.chess_v1.tools.turn')}:
              </span>
              <button
                type="button"
                onClick={() => {
                  setTurn('white');
                  setFenOutput(boardToFen(board, 'white', castling, ep));
                }}
                aria-pressed={turn === 'white'}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${turn === 'white' ? 'bg-white text-black' : 'bg-[rgba(255,255,255,0.1)] text-[var(--textSecondary)]'}`}
              >
                {t('games.chess_v1.status.white')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTurn('black');
                  setFenOutput(boardToFen(board, 'black', castling, ep));
                }}
                aria-pressed={turn === 'black'}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${turn === 'black' ? 'bg-gray-800 text-white' : 'bg-[rgba(255,255,255,0.1)] text-[var(--textSecondary)]'}`}
              >
                {t('games.chess_v1.status.black')}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--textSecondary)] w-20">
                {t('games.chess_v1.tools.castling')}:
              </span>
              <div className="flex gap-1">
                {(['K', 'Q', 'k', 'q'] as const).map((k) => {
                  const labels: Record<string, string> = {
                    K: 'wK',
                    Q: 'wQ',
                    k: 'bK',
                    q: 'bQ',
                  };
                  const names: Record<string, string> = {
                    K: t('games.chess_v1.tools.castleWhiteKing'),
                    Q: t('games.chess_v1.tools.castleWhiteQueen'),
                    k: t('games.chess_v1.tools.castleBlackKing'),
                    q: t('games.chess_v1.tools.castleBlackQueen'),
                  };
                  const keys: Record<string, string> = {
                    K: 'whiteKingSide',
                    Q: 'whiteQueenSide',
                    k: 'blackKingSide',
                    q: 'blackQueenSide',
                  };
                  return (
                    <button
                      type="button"
                      key={k}
                      title={names[k]}
                      aria-label={names[k]}
                      aria-pressed={castling[keys[k]]}
                      onClick={() => {
                        const newCastling = {
                          ...castling,
                          [keys[k]]: !castling[keys[k]],
                        };
                        setCastling(newCastling);
                        setFenOutput(boardToFen(board, turn, newCastling, ep));
                      }}
                      className={`px-2 py-1 text-[10px] rounded font-mono transition-colors ${castling[keys[k]] ? 'bg-[var(--primary)] text-white' : 'bg-[rgba(255,255,255,0.1)] text-[var(--textSecondary)]'}`}
                    >
                      {labels[k]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)]">
          <div className="text-xs font-semibold text-[var(--textSecondary)] mb-2">
            <label htmlFor={fenOutputId}>
              {t('games.chess_v1.tools.fenOutput')}
            </label>{' '}
          </div>
          <input
            id={fenOutputId}
            type="text"
            readOnly
            value={fenOutput}
            className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-[rgba(255,255,255,0.03)] border border-[var(--glassBorder)] text-[var(--text)]"
          />
          <button
            type="button"
            onClick={copyFen}
            className="mt-2 px-3 py-1.5 text-xs rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)] text-[var(--textSecondary)] hover:text-[var(--color)] transition-colors"
          >
            {copyState === 'copied'
              ? t('games.chess_v1.moveList.copied')
              : copyState === 'failed'
                ? t('games.chess_v1.moveList.copyFailed')
                : t('games.chess_v1.controls.analysisCopyFen')}{' '}
          </button>
        </div>

        <div className="p-3 rounded-lg bg-[var(--glassBg)] border border-[var(--glassBorder)]">
          <div className="text-xs font-semibold text-[var(--textSecondary)] mb-2">
            {t('games.chess_v1.tools.presetsTitle')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_POSITIONS.map((pos) => (
              <button
                type="button"
                key={pos.id}
                onClick={() => loadPreset(pos.fen)}
                className="px-3 py-1.5 text-[11px] rounded-lg bg-[rgba(255,255,255,0.05)] border border-[var(--glassBorder)] text-[var(--textSecondary)] hover:text-[var(--color)] hover:bg-[var(--backgroundHover)] transition-colors"
              >
                {t(`games.chess_v1.tools.presets.${pos.id}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
