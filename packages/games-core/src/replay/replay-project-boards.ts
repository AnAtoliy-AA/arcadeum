import type {
  BackgammonSnapshot,
  CheckersSnapshot,
  ChessSnapshot,
  GoSnapshot,
  ReplayCell,
  SeaBattleSnapshot,
  TicTacToeSnapshot,
} from './replay.types';
import {
  arr,
  cell,
  findPlayer,
  grid,
  num,
  playerIds,
  rec,
  str,
  type Rec,
} from './replay-readers';

const FALLBACK_SYMBOLS = ['X', 'O', '△', '□', '◇', '☆'];

export function projectTicTacToe(state: Rec): TicTacToeSnapshot {
  const order = playerIds(state);
  const teams = arr(state.teams).map(rec);
  const symbolOf = (owner: string): string => {
    const player = findPlayer(state, owner);
    const symbol = str(player.symbol);
    if (symbol) return symbol;
    const teamIndex = teams.findIndex((t) => t.id === owner);
    const index = teamIndex >= 0 ? teamIndex : order.indexOf(owner);
    return FALLBACK_SYMBOLS[index] ?? '?';
  };
  const board = grid(state.board).map((row) =>
    row.map((c) => (typeof c === 'string' && c ? symbolOf(c) : null)),
  );
  const winLine = Array.isArray(state.winLine)
    ? state.winLine
        .map(cell)
        .filter((c): c is ReplayCell => c !== null)
    : null;
  return { kind: 'tic_tac_toe', board, winLine };
}

const CHESS_LETTERS: Record<string, string> = {
  king: 'k',
  queen: 'q',
  rook: 'r',
  bishop: 'b',
  knight: 'n',
  pawn: 'p',
};

function chessSquare(v: unknown): ReplayCell | null {
  const p = rec(v);
  const rank = num(p.rank);
  const file = str(p.file);
  if (rank === null || !file) return null;
  return { row: 8 - rank, col: file.charCodeAt(0) - 97 };
}

export function projectChess(state: Rec): ChessSnapshot {
  const rows = grid(state.board).map((row) =>
    row
      .map((c) => {
        const piece = rec(c);
        const letter = CHESS_LETTERS[str(piece.type) ?? ''];
        if (!letter) return '.';
        return piece.color === 'white' ? letter.toUpperCase() : letter;
      })
      .join(''),
  );
  const history = arr(state.moveHistory);
  const last = rec(history[history.length - 1]);
  const from = chessSquare(last.from);
  const to = chessSquare(last.to);
  return {
    kind: 'chess',
    rows,
    check: state.isCheck === true,
    lastMove: from && to ? { from, to } : null,
  };
}

export function projectCheckers(state: Rec): CheckersSnapshot {
  const order = playerIds(state);
  const rows = grid(state.board).map((row) =>
    row
      .map((c) => {
        const piece = rec(c);
        const owner = str(piece.playerId);
        if (!owner) return '.';
        const letter = order.indexOf(owner) === 1 ? 'b' : 'a';
        return piece.type === 'king' ? letter.toUpperCase() : letter;
      })
      .join(''),
  );
  const colors = order.map((id) => str(findPlayer(state, id).color) ?? '');
  return { kind: 'checkers', rows, colors };
}

export function projectGo(state: Rec): GoSnapshot {
  const rows = grid(state.board).map((row) =>
    row.map((c) => (c === 'black' ? 'b' : c === 'white' ? 'w' : '.')).join(''),
  );
  const captures = rec(state.captures);
  return {
    kind: 'go',
    rows,
    lastMove: cell(state.lastMove),
    captures: {
      black: num(captures.black) ?? 0,
      white: num(captures.white) ?? 0,
    },
  };
}

export function projectSeaBattle(state: Rec): SeaBattleSnapshot {
  const players = arr(state.players).map(rec);
  if (players.length === 0) throw new Error('no players');
  const boards = players.map((p) => {
    const sunk = new Set<string>();
    for (const ship of arr(p.ships).map(rec)) {
      if (ship.sunk !== true) continue;
      for (const c of arr(ship.cells).map(cell)) {
        if (c) sunk.add(`${c.row}:${c.col}`);
      }
    }
    const rows = grid(p.board).map((row, r) =>
      row
        .map((v, c) => {
          if (sunk.has(`${r}:${c}`)) return '4';
          const n = num(v) ?? 0;
          return n >= 0 && n <= 3 ? String(n) : '0';
        })
        .join(''),
    );
    return { playerId: str(p.playerId) ?? '', rows };
  });
  const shot = rec(state.lastAttack);
  const targetId = str(shot.targetId);
  const at = cell(shot);
  return {
    kind: 'sea_battle',
    boards,
    lastShot: targetId && at ? { targetId, ...at } : null,
  };
}

export function projectBackgammon(state: Rec): BackgammonSnapshot {
  const ids = playerIds(state);
  const rawPoints = arr(state.points);
  if (rawPoints.length === 0) throw new Error('no points');
  const points = rawPoints.map((p) => {
    const point = rec(p);
    const owner = str(point.playerId);
    return {
      owner: owner ? ids.indexOf(owner) : -1,
      count: num(point.count) ?? 0,
    };
  });
  const bar = rec(state.bar);
  const off = rec(state.borneOff);
  return {
    kind: 'backgammon',
    playerIds: ids,
    points,
    bar: ids.map((id) => num(bar[id]) ?? 0),
    off: ids.map((id) => num(off[id]) ?? 0),
    dice: arr(state.dice).filter((d): d is number => typeof d === 'number'),
  };
}
