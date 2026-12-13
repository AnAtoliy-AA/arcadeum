'use client';

import type { ReplaySnapshot } from '@arcadeum/games-core/replay/index';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { ReplayDetail } from '../lib/types';
import { useReplayPlayerLabel } from './useReplayPlayerLabel';
import { TicTacToeReplayBoard } from './boards/TicTacToeReplayBoard';
import {
  CheckersReplayBoard,
  ChessReplayBoard,
} from './boards/ChessReplayBoard';
import { GoReplayBoard } from './boards/GoReplayBoard';
import { SeaBattleReplayBoard } from './boards/SeaBattleReplayBoard';
import { BackgammonReplayBoard } from './boards/BackgammonReplayBoard';
import { RaceReplayBoard } from './boards/RaceReplayBoard';
import { TableReplayBoard } from './boards/TableReplayBoard';

interface ReplayBoardProps {
  replay: ReplayDetail;
  snapshot: ReplaySnapshot | null;
  previous: ReplaySnapshot | null;
}

function same<K extends ReplaySnapshot['kind']>(
  kind: K,
  s: ReplaySnapshot | null,
): Extract<ReplaySnapshot, { kind: K }> | null {
  return s && s.kind === kind
    ? (s as Extract<ReplaySnapshot, { kind: K }>)
    : null;
}

/** Renders one recorded position with the renderer for its game family. */
export function ReplayBoard({ replay, snapshot, previous }: ReplayBoardProps) {
  const { t } = useTranslation();
  const playerLabel = useReplayPlayerLabel(replay);

  if (!snapshot) {
    return (
      <p
        data-testid="replay-board-empty"
        className="py-16 text-center text-[14px] text-[var(--textSecondary)]"
      >
        {t('games.replay.viewer.startPosition')}
      </p>
    );
  }

  switch (snapshot.kind) {
    case 'tic_tac_toe':
      return (
        <TicTacToeReplayBoard
          snapshot={snapshot}
          previous={same('tic_tac_toe', previous)}
        />
      );
    case 'chess':
      return <ChessReplayBoard snapshot={snapshot} />;
    case 'checkers':
      return (
        <CheckersReplayBoard
          snapshot={snapshot}
          previous={same('checkers', previous)}
        />
      );
    case 'go':
      return (
        <GoReplayBoard
          snapshot={snapshot}
          capturesLabel={t('games.replay.viewer.go.captures', {
            black: snapshot.captures.black,
            white: snapshot.captures.white,
          })}
        />
      );
    case 'sea_battle':
      return (
        <SeaBattleReplayBoard
          snapshot={snapshot}
          fleetLabel={(id) =>
            t('games.replay.viewer.fleetOf', { name: playerLabel(id) })
          }
        />
      );
    case 'backgammon':
      return (
        <BackgammonReplayBoard
          snapshot={snapshot}
          labels={{
            bar: t('games.replay.viewer.backgammon.bar'),
            off: t('games.replay.viewer.backgammon.off'),
            player: playerLabel,
          }}
        />
      );
    case 'race':
      return (
        <RaceReplayBoard
          snapshot={snapshot}
          labels={{
            player: playerLabel,
            finish: t('games.replay.viewer.race.finish'),
            yard: t('games.replay.viewer.race.yard'),
            home: t('games.replay.viewer.race.home'),
            die: (value) => t('games.replay.viewer.race.die', { value }),
          }}
        />
      );
    case 'table':
      return (
        <TableReplayBoard
          snapshot={snapshot}
          labels={{
            player: playerLabel,
            stat: (k) => t(`games.replay.viewer.table.${k}`),
          }}
        />
      );
  }
}
