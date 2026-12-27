import type {
  TowerDefenseSnapshot,
  TowerDefenseWaveSnapshot,
} from './replay.types';
import {
  GRID_HEIGHT,
  GRID_WIDTH,
} from '../games/tower-defense/tower-defense.constants';
import { arr, num, rec, str, type Rec } from './replay-readers';

function waveOf(v: unknown): TowerDefenseWaveSnapshot | null {
  const w = rec(v);
  const wave = num(w.wave);
  if (wave === null) return null;
  return {
    wave,
    enemiesTotal: num(w.enemiesTotal) ?? 0,
    killed: num(w.killed) ?? 0,
    leaked: num(w.leaked) ?? 0,
    baseDamage: num(w.baseDamage) ?? 0,
  };
}

/** Public snapshot of a Tower Defense game: map, towers, wave, base and gold. */
export function projectTowerDefense(state: Rec): TowerDefenseSnapshot {
  const players = arr(state.players).map(rec);
  if (players.length === 0) throw new Error('no players');
  const result = str(state.result);
  return {
    kind: 'tower_defense',
    width: GRID_WIDTH,
    height: GRID_HEIGHT,
    towers: arr(state.towers).map((v) => {
      const t = rec(v);
      return {
        id: num(t.id) ?? 0,
        ownerId: str(t.ownerId) ?? '',
        type: str(t.type) ?? 'arrow',
        level: num(t.level) ?? 1,
        x: num(t.x) ?? 0,
        y: num(t.y) ?? 0,
      };
    }),
    wave: num(state.wave) ?? 1,
    totalWaves: num(state.totalWaves) ?? 0,
    baseHealth: num(state.baseHealth) ?? 0,
    maxBaseHealth: num(state.maxBaseHealth) ?? 0,
    players: players.map((p) => ({
      playerId: str(p.playerId) ?? '',
      gold: num(p.gold) ?? 0,
      kills: num(p.kills) ?? 0,
      alive: p.alive !== false,
    })),
    lastWave: waveOf(state.lastWave),
    result: result === 'victory' || result === 'defeat' ? result : null,
  };
}
