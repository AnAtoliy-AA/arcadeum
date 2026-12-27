import { isValidMove } from './engine';
import type { MoveSource, MoveTarget, SolitaireState } from '../types';

/** Pixels a pointer must travel before a press becomes a drag. */
export const DRAG_THRESHOLD_PX = 6;
/** Max gap between two touch taps to count as a double tap. */
export const DOUBLE_TAP_MS = 350;

export function encodeSource(source: MoveSource): string {
  switch (source.kind) {
    case 'waste':
      return 'waste';
    case 'foundation':
      return `foundation:${source.foundationIndex}`;
    default:
      return `tableau:${source.pileIndex}:${source.cardIndex}`;
  }
}

export function decodeSource(
  raw: string | null | undefined,
): MoveSource | null {
  if (!raw) return null;
  const [kind, a, b] = raw.split(':');
  if (kind === 'waste') return { kind: 'waste' };
  if (kind === 'foundation' && a !== undefined && Number.isInteger(+a)) {
    return { kind: 'foundation', foundationIndex: +a };
  }
  if (
    kind === 'tableau' &&
    a !== undefined &&
    b !== undefined &&
    Number.isInteger(+a) &&
    Number.isInteger(+b)
  ) {
    return { kind: 'tableau', pileIndex: +a, cardIndex: +b };
  }
  return null;
}

export function encodeTarget(target: MoveTarget): string {
  return target.kind === 'foundation'
    ? `foundation:${target.foundationIndex}`
    : `tableau:${target.pileIndex}`;
}

export function decodeTarget(
  raw: string | null | undefined,
): MoveTarget | null {
  if (!raw) return null;
  const [kind, a] = raw.split(':');
  if (a === undefined || !Number.isInteger(+a)) return null;
  if (kind === 'foundation') return { kind, foundationIndex: +a };
  if (kind === 'tableau') return { kind, pileIndex: +a };
  return null;
}

export interface DropRect {
  target: MoveTarget;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Finds the drop zone under a point. An exact hit wins; otherwise a point
 * below a tableau column (a long fanned pile, or the slack under a short one)
 * still counts as that column so the player does not have to aim precisely.
 */
export function hitTestDrop(
  rects: DropRect[],
  x: number,
  y: number,
): MoveTarget | null {
  const exact = rects.find(
    (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom,
  );
  if (exact) return exact.target;
  const below = rects.find(
    (r) =>
      r.target.kind === 'tableau' &&
      x >= r.left &&
      x <= r.right &&
      y > r.bottom,
  );
  return below?.target ?? null;
}

/** Every drop zone that would accept the dragged cards. */
export function validDropTargets(
  game: SolitaireState,
  source: MoveSource,
): MoveTarget[] {
  const targets: MoveTarget[] = [];
  game.foundations.forEach((_, foundationIndex) =>
    targets.push({ kind: 'foundation', foundationIndex }),
  );
  game.tableau.forEach((_, pileIndex) =>
    targets.push({ kind: 'tableau', pileIndex }),
  );
  return targets.filter((t) => isValidMove(game, source, t));
}

export function sameTarget(a: MoveTarget | null, b: MoveTarget | null) {
  return !!a && !!b && encodeTarget(a) === encodeTarget(b);
}
