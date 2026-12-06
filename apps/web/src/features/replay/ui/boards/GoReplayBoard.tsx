'use client';

import type { GoSnapshot } from '@arcadeum/games-core/replay/index';
import { goColumnLetters, goLabel } from '../../lib/cellLabels';

const CELL = 10;
const MARGIN = 12;

export function GoReplayBoard({
  snapshot,
  capturesLabel,
}: {
  snapshot: GoSnapshot;
  capturesLabel: string;
}) {
  const size = snapshot.rows.length;
  const view = (size - 1) * CELL + MARGIN * 2;
  const pos = (i: number) => MARGIN + i * CELL;
  const letters = goColumnLetters(size);

  return (
    <figure className="flex w-full max-w-[32rem] flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${view} ${view}`}
        role="img"
        aria-label={`Go ${size}x${size}`}
        data-testid="replay-board-go"
        className="w-full rounded-xl border border-[var(--glassBorder)] bg-[#d9b46a] shadow-lg"
      >
        {Array.from({ length: size }, (_, i) => (
          <g key={i} stroke="#4a3517" strokeWidth={0.35}>
            <line x1={pos(0)} y1={pos(i)} x2={pos(size - 1)} y2={pos(i)} />
            <line x1={pos(i)} y1={pos(0)} x2={pos(i)} y2={pos(size - 1)} />
          </g>
        ))}
        {letters.map((l, i) => (
          <text
            key={l}
            x={pos(i)}
            y={MARGIN / 2 + 1}
            fontSize={3.2}
            textAnchor="middle"
            fill="#4a3517"
          >
            {l}
          </text>
        ))}
        {snapshot.rows.map((row, r) =>
          row
            .split('')
            .map((v, c) =>
              v === '.' ? null : (
                <circle
                  key={`${r}-${c}`}
                  data-stone={v}
                  aria-label={goLabel(r, c, size)}
                  cx={pos(c)}
                  cy={pos(r)}
                  r={CELL * 0.46}
                  fill={v === 'b' ? '#111827' : '#f9fafb'}
                  stroke={v === 'b' ? '#000000' : '#9ca3af'}
                  strokeWidth={0.4}
                />
              ),
            ),
        )}
        {snapshot.lastMove && (
          <circle
            cx={pos(snapshot.lastMove.col)}
            cy={pos(snapshot.lastMove.row)}
            r={CELL * 0.18}
            fill="none"
            stroke="#ef4444"
            strokeWidth={0.9}
          />
        )}
      </svg>
      <figcaption className="text-[13px] text-[var(--textSecondary)]">
        {capturesLabel}
      </figcaption>
    </figure>
  );
}
