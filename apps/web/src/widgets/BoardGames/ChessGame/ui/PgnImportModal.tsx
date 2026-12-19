'use client';

import { useState, useCallback, useEffect, useId, useRef } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { parsePgnDetailed, type PgnGame } from '../lib/pgn-import';

interface PgnImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (game: PgnGame) => void;
}

type PgnError =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'noMoves' }
  | { kind: 'illegal'; move: string; number: number };

export function PgnImportModal({
  isOpen,
  onClose,
  onImport,
}: PgnImportModalProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const errorId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [pgnText, setPgnText] = useState('');
  const [error, setError] = useState<PgnError | null>(null);

  const handleImport = useCallback(() => {
    const result = parsePgnDetailed(pgnText);
    if (!result.ok) {
      setError(
        result.error === 'illegal'
          ? { kind: 'illegal', move: result.token, number: result.moveNumber }
          : { kind: result.error },
      );
      return;
    }
    onImport(result.game);
    setPgnText('');
    setError(null);
    onClose();
  }, [pgnText, onImport, onClose]);

  const handleClose = useCallback(() => {
    setPgnText('');
    setError(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    textareaRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const errorText = !error
    ? null
    : error.kind === 'empty'
      ? t('games.chess_v1.controls.pgnErrorEmpty')
      : error.kind === 'invalid'
        ? t('games.chess_v1.controls.pgnErrorInvalid')
        : error.kind === 'noMoves'
          ? t('games.chess_v1.controls.pgnErrorNoMoves')
          : t('games.chess_v1.controls.pgnErrorIllegalMove', {
              number: error.number,
              move: error.move,
            });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg mx-4 p-6 rounded-2xl bg-[var(--glassBg)] border border-[var(--glassBorder)] shadow-2xl"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 id={titleId} className="text-lg font-bold text-[var(--color)]">
            {t('games.chess_v1.controls.pgnImportTitle')}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('games.chess_v1.controls.closeAction')}
            className="text-[var(--textSecondary)] hover:text-[var(--color)] transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>
        <p className="text-xs text-[var(--textSecondary)] mb-3">
          {t('games.chess_v1.controls.pgnImportHint')}
        </p>
        <textarea
          ref={textareaRef}
          value={pgnText}
          onChange={(e) => {
            setPgnText(e.target.value);
            setError(null);
          }}
          placeholder={`[Event "Casual Game"]\n[White "Player1"]\n[Black "Player2"]\n[Result "*"]\n\n1. e4 e5 2. Nf3 Nc6 *`}
          aria-label={t('games.chess_v1.controls.pgnPasteLabel')}
          aria-invalid={errorText ? true : undefined}
          aria-describedby={errorText ? errorId : undefined}
          className="w-full h-48 p-3 rounded-xl bg-[var(--background)] border border-[var(--glassBorder)] text-[var(--color)] text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-[var(--primary)] placeholder:text-[var(--textSecondary)]/50"
          spellCheck={false}
        />
        {errorText && (
          <div
            id={errorId}
            role="alert"
            className="mt-2 text-xs text-red-400 font-medium"
          >
            {errorText}
          </div>
        )}
        <div className="flex gap-3 mt-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 py-2 px-4 rounded-lg bg-[var(--backgroundHover)] border border-[var(--glassBorder)] text-[var(--textSecondary)] text-xs font-semibold cursor-pointer hover:text-[var(--color)] transition-colors"
          >
            {t('games.chess_v1.controls.cancel')}
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="flex-1 py-2 px-4 rounded-lg bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--color)] text-xs font-semibold cursor-pointer hover:bg-[var(--primary)]/25 transition-colors"
          >
            {t('games.chess_v1.controls.importAction')}
          </button>
        </div>
      </div>
    </div>
  );
}
