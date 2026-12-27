'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  DOUBLE_TAP_MS,
  DRAG_THRESHOLD_PX,
  decodeSource,
  decodeTarget,
  encodeSource,
  hitTestDrop,
  validDropTargets,
  type DropRect,
} from '../lib/dnd';
import { getSourceCards, isValidMove } from '../lib/engine';
import type { Card, MoveSource, MoveTarget, SolitaireState } from '../types';

const SNAP_BACK_MS = 180;

export interface SolitaireDragState {
  source: MoveSource;
  cards: Card[];
  /** Pointer position (viewport px). */
  x: number;
  y: number;
  /** Pointer offset inside the grabbed card, and card size. */
  grabX: number;
  grabY: number;
  width: number;
  height: number;
  over: MoveTarget | null;
  valid: MoveTarget[];
  /** True while the ghost animates back to `origin` after a rejected drop. */
  returning: boolean;
  origin: { x: number; y: number };
}

interface Options {
  game: SolitaireState;
  disabled?: boolean;
  onStart: () => void;
  onMove: (source: MoveSource, target: MoveTarget) => void;
  onAutoMove: (source: MoveSource) => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Pointer-event drag and drop for the solitaire board. Works for mouse, pen
 * and touch (HTML5 DnD never fires on touch). Short presses are left to the
 * click-to-move path; a second quick touch tap auto-moves to a foundation.
 */
export function useSolitaireDrag({
  game,
  disabled,
  onStart,
  onMove,
  onAutoMove,
}: Options) {
  const [drag, setDrag] = useState<SolitaireDragState | null>(null);
  const pressRef = useRef<{
    id: number;
    source: MoveSource;
    startX: number;
    startY: number;
    grabX: number;
    grabY: number;
    rect: DOMRect;
    dragging: boolean;
    pointerType: string;
  } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);
  const lastTapRef = useRef<{ key: string; at: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const readRects = useCallback((): DropRect[] => {
    const root = rootRef.current;
    if (!root) return [];
    const rects: DropRect[] = [];
    root.querySelectorAll<HTMLElement>('[data-sol-drop]').forEach((el) => {
      const target = decodeTarget(el.dataset.solDrop);
      if (!target) return;
      const r = el.getBoundingClientRect();
      rects.push({
        target,
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
      });
    });
    return rects;
  }, []);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (disabled || e.button !== 0 || !e.isPrimary) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>(
        '[data-sol-src]',
      );
      const source = decodeSource(el?.dataset.solSrc);
      if (!el || !source || getSourceCards(game, source).length === 0) return;
      const rect = el.getBoundingClientRect();
      pressRef.current = {
        id: e.pointerId,
        source,
        startX: e.clientX,
        startY: e.clientY,
        grabX: e.clientX - rect.left,
        grabY: e.clientY - rect.top,
        rect,
        dragging: false,
        pointerType: e.pointerType,
      };
    },
    [disabled, game],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const press = pressRef.current;
      if (!press || press.id !== e.pointerId) return;
      if (!press.dragging) {
        const moved = Math.hypot(
          e.clientX - press.startX,
          e.clientY - press.startY,
        );
        if (moved < DRAG_THRESHOLD_PX) return;
        press.dragging = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Capture is best effort (unsupported in some test environments).
        }
        onStart();
      }
      e.preventDefault();
      const target = hitTestDrop(readRects(), e.clientX, e.clientY);
      const valid = validDropTargets(game, press.source);
      setDrag({
        source: press.source,
        cards: getSourceCards(game, press.source),
        x: e.clientX,
        y: e.clientY,
        grabX: press.grabX,
        grabY: press.grabY,
        width: press.rect.width,
        height: press.rect.height,
        over: target,
        valid,
        returning: false,
        origin: { x: press.rect.left, y: press.rect.top },
      });
    },
    [game, onStart, readRects],
  );

  const finish = useCallback(
    (e: ReactPointerEvent<HTMLElement>, commit: boolean) => {
      const press = pressRef.current;
      if (!press || press.id !== e.pointerId) return;
      pressRef.current = null;

      if (!press.dragging) {
        if (commit && press.pointerType === 'touch') {
          const key = encodeSource(press.source);
          const last = lastTapRef.current;
          const now = Date.now();
          if (last && last.key === key && now - last.at <= DOUBLE_TAP_MS) {
            lastTapRef.current = null;
            suppressClickRef.current = true;
            setTimeout(() => (suppressClickRef.current = false), 0);
            onAutoMove(press.source);
          } else {
            lastTapRef.current = { key, at: now };
          }
        }
        return;
      }

      // The click that follows a drag release must not toggle selection.
      suppressClickRef.current = true;
      setTimeout(() => (suppressClickRef.current = false), 0);

      const target = commit
        ? hitTestDrop(readRects(), e.clientX, e.clientY)
        : null;
      if (target && isValidMove(game, press.source, target)) {
        setDrag(null);
        onMove(press.source, target);
        return;
      }
      // Rejected drop: snap the ghost back (instantly when motion is reduced).
      if (!prefersReducedMotion()) {
        setDrag((d) => (d ? { ...d, over: null, returning: true } : d));
        timerRef.current = setTimeout(() => setDrag(null), SNAP_BACK_MS);
      } else {
        setDrag(null);
      }
    },
    [game, onAutoMove, onMove, readRects],
  );

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => finish(e, true),
    [finish],
  );
  const onPointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => finish(e, false),
    [finish],
  );
  const onClickCapture = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (suppressClickRef.current) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, []);

  return {
    drag,
    rootRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onClickCapture,
    },
  };
}
