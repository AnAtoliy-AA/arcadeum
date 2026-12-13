import type {
  RaceSnapshot,
  TablePlayerSnapshot,
  TableSnapshot,
} from './replay.types';
import {
  arr,
  cardLabel,
  num,
  playerIds,
  rec,
  str,
  type Rec,
} from './replay-readers';

const PACHISI_FINISH = 56;

export function projectPachisi(state: Rec): RaceSnapshot {
  const tokens = rec(state.tokens);
  const players = arr(state.players).map(rec);
  if (players.length === 0) throw new Error('no players');
  return {
    kind: 'race',
    length: PACHISI_FINISH,
    players: players.map((p) => {
      const id = str(p.playerId) ?? '';
      return {
        playerId: id,
        color: str(p.color),
        tokens: arr(tokens[id]).map((t) => num(rec(t).progress) ?? -1),
      };
    }),
    die: num(state.die) ?? num(state.lastDie),
  };
}

export function projectCatDash(state: Rec): RaceSnapshot {
  const players = arr(state.players).map(rec);
  if (players.length === 0) throw new Error('no players');
  const length = num(state.trackLength) ?? arr(state.track).length;
  return {
    kind: 'race',
    length: Math.max(1, length),
    players: players.map((p) => ({
      playerId: str(p.playerId) ?? '',
      color: str(p.catId),
      tokens: [num(p.position) ?? 0],
    })),
    die: null,
  };
}

function count(v: unknown): number | undefined {
  return Array.isArray(v) ? v.length : undefined;
}

function trickCards(state: Rec): string[] {
  return arr(rec(state.currentTrick).plays)
    .map((p) => cardLabel(rec(p).card))
    .filter((c): c is string => c !== null);
}

function finishTable(
  players: TablePlayerSnapshot[],
  extra: Omit<TableSnapshot, 'kind' | 'players'>,
): TableSnapshot {
  if (players.length === 0) throw new Error('no players');
  return { kind: 'table', players, ...extra };
}

export function projectCritical(state: Rec): TableSnapshot {
  const players = arr(state.players).map((raw) => {
    const p = rec(raw);
    return {
      playerId: str(p.playerId) ?? '',
      out: p.alive === false,
      cards: count(p.hand) ?? 0,
    };
  });
  return finishTable(players, {
    deck: count(state.deck),
    discard: count(state.discardPile),
    cards: [],
  });
}

export function projectCascade(state: Rec): TableSnapshot {
  const players = arr(state.players).map((raw) => {
    const p = rec(raw);
    return {
      playerId: str(p.playerId) ?? '',
      out: p.alive === false,
      cards: count(p.hand) ?? 0,
    };
  });
  const top = cardLabel(state.topCard);
  return finishTable(players, {
    deck: count(state.drawPile),
    discard: count(state.discardPile),
    cards: top ? [top] : [],
  });
}

export function projectTrickGame(state: Rec): TableSnapshot {
  const hands = rec(state.hands);
  const scores = rec(state.scores);
  const taken = rec(state.taken);
  const bids = rec(state.bids);
  const hasBids = Object.keys(bids).length > 0;
  const players = playerIds(state).map((id) => {
    const p: TablePlayerSnapshot = {
      playerId: id,
      out: false,
      cards: count(hands[id]) ?? 0,
      score: num(scores[id]) ?? 0,
    };
    const takenCards = count(taken[id]);
    if (hasBids) {
      p.bid = num(bids[id]);
      // Spades: four cards per trick.
      if (takenCards !== undefined) p.tricks = Math.floor(takenCards / 4);
    }
    return p;
  });
  return finishTable(players, { cards: trickCards(state) });
}

export function projectHoldem(state: Rec): TableSnapshot {
  const players = arr(state.players).map((raw) => {
    const p = rec(raw);
    return {
      playerId: str(p.playerId) ?? '',
      out: p.folded === true,
      chips: num(p.chips) ?? num(p.stack) ?? 0,
      bet: num(p.currentBet) ?? 0,
    };
  });
  return finishTable(players, {
    pot: num(state.pot) ?? 0,
    cards: arr(state.communityCards)
      .map(cardLabel)
      .filter((c): c is string => c !== null),
  });
}
