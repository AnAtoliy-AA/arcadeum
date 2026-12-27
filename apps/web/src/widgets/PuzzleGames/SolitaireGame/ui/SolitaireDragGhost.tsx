'use client';

import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import type { SolitaireDragState } from '../hooks/useSolitaireDrag';
import { CardView } from './CardView';

const FAN_PX = 26;

/** Floating copy of the dragged cards, portalled out of the clipped board. */
export function SolitaireDragGhost({
  drag,
  vars,
}: {
  drag: SolitaireDragState;
  vars: CSSProperties;
}) {
  if (typeof document === 'undefined') return null;
  const left = drag.returning ? drag.origin.x : drag.x - drag.grabX;
  const top = drag.returning ? drag.origin.y : drag.y - drag.grabY;
  return createPortal(
    <div
      data-testid="solitaire-drag-ghost"
      aria-hidden="true"
      style={{
        ...vars,
        position: 'fixed',
        left,
        top,
        width: drag.width,
        pointerEvents: 'none',
        zIndex: 80,
        transition: drag.returning
          ? 'left 180ms ease-out, top 180ms ease-out'
          : 'none',
      }}
      className="drop-shadow-2xl scale-105 origin-top-left"
    >
      {drag.cards.map((card, i) => (
        <div
          key={card.id}
          style={{
            position: i === 0 ? 'relative' : 'absolute',
            top: i === 0 ? undefined : i * FAN_PX,
            left: 0,
            width: '100%',
            height: drag.height,
          }}
        >
          <CardView card={card} />
        </div>
      ))}
    </div>,
    document.body,
  );
}
