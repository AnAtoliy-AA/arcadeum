'use client';

import { useMemo, type CSSProperties } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { getSourceCards, isValidMove } from '../lib/engine';
import { encodeSource, encodeTarget, sameTarget } from '../lib/dnd';
import { useSolitaireDrag } from '../hooks/useSolitaireDrag';
import { useSolitaireTheme } from '../lib/SolitaireThemeContext';
import type { SolitaireTheme } from '../lib/theme';
import type {
  Card,
  MoveSource,
  MoveTarget,
  SolitaireHint,
  SolitaireState,
  Suit,
} from '../types';
import { CardView } from './CardView';
import { SolitaireDragGhost } from './SolitaireDragGhost';

interface SolitaireBoardProps {
  game: SolitaireState;
  selection: MoveSource | null;
  activeHint?: SolitaireHint | null;
  onSelect: (source: MoveSource | null) => void;
  onDraw: () => void;
  onMove: (source: MoveSource, target: MoveTarget) => void;
  /** Freezes drag and drop (e.g. while the game is paused). */
  disabled?: boolean;
}

const SUIT_GLYPHS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

function boardVars(theme: SolitaireTheme): CSSProperties {
  return {
    '--sol-table-bg': theme.tableBackground,
    '--sol-table-border': theme.tableBorder,
    '--sol-empty-slot': theme.emptySlot,
    '--sol-empty-slot-border': theme.emptySlotBorder,
    '--sol-selected-ring': theme.selectedRing,
    '--sol-card-back': theme.cardBack,
    '--sol-card-back-border': theme.cardBackBorder,
  } as CSSProperties;
}

export function SolitaireBoard({
  game,
  selection,
  activeHint,
  onSelect,
  onDraw,
  onMove,
  disabled,
}: SolitaireBoardProps) {
  const { t } = useTranslation();
  const theme = useSolitaireTheme();

  const isHintSourceWaste = activeHint?.source.kind === 'waste';
  const isHintTargetFoundation = (fIdx: number) =>
    activeHint?.target.kind === 'foundation' &&
    activeHint.target.foundationIndex === fIdx;
  const isHintSourceTableau = (pIdx: number, cIdx: number) =>
    activeHint?.source.kind === 'tableau' &&
    activeHint.source.pileIndex === pIdx &&
    activeHint.source.cardIndex === cIdx;
  const isHintTargetTableau = (pIdx: number) =>
    activeHint?.target.kind === 'tableau' &&
    activeHint.target.pileIndex === pIdx;

  const selectedCards = useMemo(
    () => (selection ? getSourceCards(game, selection) : []),
    [game, selection],
  );

  const tryMove = (target: MoveTarget) => {
    if (!selection) return;
    if (isValidMove(game, selection, target)) {
      onMove(selection, target);
    }
    onSelect(null);
  };

  const tryAutoFoundation = (card: Card) => {
    const source = findCardSource(game, card);
    for (let index = 0; index < game.foundations.length; index += 1) {
      const target = { kind: 'foundation' as const, foundationIndex: index };
      if (isValidMove(game, source, target)) {
        onMove(source, target);
        onSelect(null);
        return;
      }
    }
  };

  const { drag, rootRef, handlers } = useSolitaireDrag({
    game,
    disabled,
    onStart: () => onSelect(null),
    onMove,
    onAutoMove: (source) => {
      const [card] = getSourceCards(game, source);
      if (card) tryAutoFoundation(card);
    },
  });

  const isDragSource = (source: MoveSource): boolean => {
    if (!drag) return false;
    if (drag.source.kind !== source.kind) return false;
    if (source.kind === 'tableau' && drag.source.kind === 'tableau') {
      return (
        drag.source.pileIndex === source.pileIndex &&
        source.cardIndex >= drag.source.cardIndex
      );
    }
    return encodeSource(drag.source) === encodeSource(source);
  };
  /** Drop-zone feedback: valid zones glow while dragging, hovered one is solid. */
  const dropClass = (target: MoveTarget): string | false => {
    if (!drag || drag.returning) return false;
    const isValid = drag.valid.some((v) => sameTarget(v, target));
    if (!isValid) return false;
    return sameTarget(drag.over, target)
      ? 'ring-4 ring-emerald-400 ring-offset-1 border-emerald-400 bg-emerald-400/20'
      : 'ring-2 ring-emerald-400/60 ring-offset-1 border-emerald-400/70';
  };

  const isSameSelection = (a: MoveSource | null, b: MoveSource): boolean => {
    if (!a) return false;
    if (a.kind !== b.kind) return false;
    switch (b.kind) {
      case 'waste':
        return true;
      case 'foundation':
        return (
          a.kind === 'foundation' && a.foundationIndex === b.foundationIndex
        );
      case 'tableau':
        return (
          a.kind === 'tableau' &&
          a.pileIndex === b.pileIndex &&
          a.cardIndex === b.cardIndex
        );
      default:
        return false;
    }
  };

  const toggleSelect = (source: MoveSource) => {
    onSelect(isSameSelection(selection, source) ? null : source);
  };

  const handleTableauClick = (pileIndex: number, cardIndex: number | null) => {
    if (
      selection &&
      !(
        selection.kind === 'tableau' &&
        selection.pileIndex === pileIndex &&
        (cardIndex === null || selection.cardIndex === cardIndex)
      )
    ) {
      const target = { kind: 'tableau' as const, pileIndex };
      if (isValidMove(game, selection, target)) {
        onMove(selection, target);
      }
      onSelect(null);
      return;
    }
    if (cardIndex === null) {
      onSelect(null);
      return;
    }
    toggleSelect({ kind: 'tableau', pileIndex, cardIndex });
  };

  return (
    <div
      data-testid="solitaire-board"
      ref={rootRef}
      {...handlers}
      style={boardVars(theme)}
      className="relative w-full rounded-2xl sm:rounded-3xl border-2 border-[var(--sol-table-border)] bg-[var(--sol-table-bg)] p-2 sm:p-4 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 select-none transition-colors duration-200 overflow-hidden"
    >
      <div className="grid grid-cols-7 gap-1.5 sm:gap-3 items-start">
        <button
          type="button"
          onClick={onDraw}
          aria-label={
            game.stock.length > 0
              ? t('games.solitaire_v1.board.draw')
              : t('games.solitaire_v1.board.recycle')
          }
          className={cx(
            'relative aspect-[68/96] w-full rounded-xl border-2 transition-all block',
            game.stock.length > 0
              ? 'cursor-pointer border-[var(--sol-card-back-border)] shadow-md hover:-translate-y-0.5'
              : 'cursor-pointer border-dashed border-[var(--sol-empty-slot-border)] bg-[var(--sol-empty-slot)] shadow-inner hover:border-[var(--primary)]',
          )}
        >
          {game.stock.length > 0 ? (
            <div className="absolute inset-0">
              <CardView
                card={{
                  ...game.stock[game.stock.length - 1],
                  faceUp: false,
                }}
              />
            </div>
          ) : (
            game.waste.length > 0 && (
              <span
                className="absolute inset-0 flex items-center justify-center text-xl sm:text-2xl text-[var(--textSecondary)] opacity-60 transition-transform hover:rotate-45"
                aria-hidden="true"
              >
                ↻
              </span>
            )
          )}
        </button>

        <div
          className={cx(
            'relative aspect-[68/96] w-full rounded-xl border-2 border-dashed border-[var(--sol-empty-slot-border)] bg-[var(--sol-empty-slot)] shadow-inner',
            isHintSourceWaste &&
              'ring-2 ring-amber-400 ring-offset-1 animate-pulse border-amber-400',
          )}
        >
          {game.waste.length > 0 && (
            <div className="absolute inset-0">
              {(() => {
                const count =
                  game.drawMode === 'draw3'
                    ? Math.min(3, game.waste.length)
                    : 1;
                const visible = game.waste.slice(-count);
                return visible.map((card, idx) => {
                  const isTop = idx === visible.length - 1;
                  const offsetClass =
                    game.drawMode === 'draw3'
                      ? idx === 0
                        ? 'left-0'
                        : idx === 1
                          ? 'left-2 sm:left-3'
                          : 'left-4 sm:left-6'
                      : 'left-0';
                  return (
                    <div
                      key={card.id}
                      data-sol-src={
                        isTop ? encodeSource({ kind: 'waste' }) : undefined
                      }
                      className={cx(
                        'absolute top-0 bottom-0 w-full',
                        offsetClass,
                        isTop && 'touch-none',
                        isTop &&
                          isDragSource({ kind: 'waste' }) &&
                          'opacity-30',
                      )}
                    >
                      <CardView
                        card={card}
                        selected={
                          isTop && isSameSelection(selection, { kind: 'waste' })
                        }
                        onClick={
                          isTop
                            ? () => toggleSelect({ kind: 'waste' })
                            : undefined
                        }
                        onDoubleClick={
                          isTop ? () => tryAutoFoundation(card) : undefined
                        }
                      />
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>

        <div
          className="aspect-[68/96] w-full pointer-events-none"
          aria-hidden="true"
        />

        {game.foundations.map((pile, foundationIndex) => {
          const suit = foundationSuitOf(foundationIndex);
          return (
            <button
              key={suit}
              type="button"
              data-sol-drop={encodeTarget({
                kind: 'foundation',
                foundationIndex,
              })}
              data-sol-src={
                pile.length > 0
                  ? encodeSource({ kind: 'foundation', foundationIndex })
                  : undefined
              }
              onClick={() => tryMove({ kind: 'foundation', foundationIndex })}
              aria-label={`${t('games.solitaire_v1.board.foundation')} ${SUIT_GLYPHS[suit]}`}
              className={cx(
                'relative aspect-[68/96] w-full rounded-xl border-2 border-dashed border-[var(--sol-empty-slot-border)] bg-[var(--sol-empty-slot)] shadow-inner transition-colors hover:border-[var(--primary)] block touch-none',
                dropClass({ kind: 'foundation', foundationIndex }),
                isHintTargetFoundation(foundationIndex) &&
                  'ring-2 ring-emerald-400 ring-offset-1 animate-pulse border-emerald-400',
              )}
            >
              {pile.length > 0 ? (
                <div className="pointer-events-none absolute inset-0">
                  <CardView card={pile[pile.length - 1]} />
                </div>
              ) : (
                <span
                  className="flex h-full w-full items-center justify-center text-lg sm:text-2xl text-[var(--textSecondary)] opacity-50 select-none font-bold"
                  aria-hidden="true"
                >
                  {SUIT_GLYPHS[suit]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 sm:mt-4 grid grid-cols-7 gap-1.5 sm:gap-3 items-start">
        {game.tableau.map((pile, pileIndex) => (
          <div
            key={pileIndex}
            data-sol-drop={encodeTarget({ kind: 'tableau', pileIndex })}
            className={cx(
              'relative rounded-xl',
              !!drag && 'min-h-[2rem]',
              dropClass({ kind: 'tableau', pileIndex }),
            )}
          >
            {pile.length === 0 ? (
              <button
                type="button"
                aria-label={`${t('games.solitaire_v1.board.pile')} ${pileIndex + 1}`}
                onClick={() => tryMove({ kind: 'tableau', pileIndex })}
                className={cx(
                  'aspect-[68/96] w-full cursor-pointer rounded-xl border-2 border-dashed border-[var(--sol-empty-slot-border)] bg-[var(--sol-empty-slot)] shadow-inner hover:border-[var(--primary)] block',
                  isHintTargetTableau(pileIndex) &&
                    'ring-2 ring-emerald-400 ring-offset-1 animate-pulse border-emerald-400',
                )}
              />
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {pile.map((card, cardIndex) => {
                  const previous = pile[cardIndex - 1];
                  const dragged = isDragSource({
                    kind: 'tableau',
                    pileIndex,
                    cardIndex,
                  });
                  const isSelected =
                    selection?.kind === 'tableau' &&
                    selection.pileIndex === pileIndex &&
                    cardIndex >= selection.cardIndex;
                  return (
                    <li
                      key={card.id}
                      data-fan={
                        cardIndex > 0
                          ? previous?.faceUp
                            ? 'faceup'
                            : 'facedown'
                          : undefined
                      }
                      className={cx(
                        'w-full relative',
                        cardIndex > 0 &&
                          (previous?.faceUp
                            ? 'mt-[calc(-141.18%+1.5rem)] sm:mt-[calc(-141.18%+1.625rem)]'
                            : 'mt-[calc(-141.18%+0.75rem)] sm:mt-[calc(-141.18%+0.875rem)]'),
                        isSelected ? 'z-20' : 'z-0',
                        dragged && 'opacity-30',
                      )}
                    >
                      <div
                        data-sol-src={
                          card.faceUp
                            ? encodeSource({
                                kind: 'tableau',
                                pileIndex,
                                cardIndex,
                              })
                            : undefined
                        }
                        className={cx(
                          'aspect-[68/96] w-full rounded-xl',
                          card.faceUp && 'touch-none',
                          isHintSourceTableau(pileIndex, cardIndex) &&
                            'ring-2 ring-amber-400 ring-offset-1 animate-pulse',
                          cardIndex === pile.length - 1 &&
                            isHintTargetTableau(pileIndex) &&
                            'ring-2 ring-emerald-400 ring-offset-1 animate-pulse',
                        )}
                      >
                        <CardView
                          card={card}
                          selected={isSelected}
                          onClick={
                            card.faceUp
                              ? () => handleTableauClick(pileIndex, cardIndex)
                              : () => handleTableauClick(pileIndex, null)
                          }
                          onDoubleClick={
                            card.faceUp && cardIndex === pile.length - 1
                              ? () => tryAutoFoundation(card)
                              : undefined
                          }
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>

      {drag && <SolitaireDragGhost drag={drag} vars={boardVars(theme)} />}

      {selectedCards.length > 0 && (
        <p
          className="mt-2.5 text-center text-xs text-[var(--color)] font-semibold"
          role="status"
        >
          {t('games.solitaire_v1.board.selectedHint')}
        </p>
      )}
    </div>
  );
}

function foundationSuitOf(index: number): Suit {
  const suits: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
  return suits[index] ?? 'spades';
}

function findCardSource(game: SolitaireState, card: Card): MoveSource {
  if (game.waste[game.waste.length - 1]?.id === card.id) {
    return { kind: 'waste' };
  }
  for (let f = 0; f < game.foundations.length; f += 1) {
    const last = game.foundations[f][game.foundations[f].length - 1];
    if (last?.id === card.id) return { kind: 'foundation', foundationIndex: f };
  }
  for (let p = 0; p < game.tableau.length; p += 1) {
    const idx = game.tableau[p].findIndex((c) => c.id === card.id);
    if (idx >= 0) return { kind: 'tableau', pileIndex: p, cardIndex: idx };
  }
  return { kind: 'waste' };
}
