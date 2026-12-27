import { describe, expect, it } from 'vitest';
import { getChessLastMovePhrase } from './moveAnnouncement';
import type { ChessClientState } from '../types';

const t = (key: string, params?: Record<string, string | number>) =>
  `${key}|${params?.player}|${params?.move}`;

function snap(moves: string[]): ChessClientState {
  return {
    players: [
      { playerId: 'w', color: 'white', isBot: false },
      { playerId: 'b', color: 'black', isBot: true },
    ],
    moveHistory: moves.map((notation, i) => ({
      notation,
      piece: { type: 'pawn', color: i % 2 === 0 ? 'white' : 'black' },
    })),
  } as unknown as ChessClientState;
}

describe('getChessLastMovePhrase', () => {
  it('is null without moves', () => {
    expect(getChessLastMovePhrase(snap([]), (id) => id, t)).toBeNull();
    expect(getChessLastMovePhrase(null, (id) => id, t)).toBeNull();
  });
  it('names the mover and the notation of the newest move', () => {
    expect(
      getChessLastMovePhrase(snap(['e4', 'e5']), (id) => `name-${id}`, t),
    ).toBe('games.chess_v1.status.movePlayed|name-b|e5');
  });
});
