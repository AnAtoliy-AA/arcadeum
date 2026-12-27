import type { Tower, TowerDefenseClientState } from '../types';

export type TowerAnnouncement =
  | { kind: 'towerBuilt'; tower: Tower }
  | { kind: 'towerUpgraded'; tower: Tower }
  | { kind: 'towerSold'; tower: Tower }
  | {
      kind: 'waveResult';
      wave: number;
      killed: number;
      total: number;
      health: number;
    }
  | { kind: 'won' }
  | { kind: 'lost' };

/**
 * What changed between two server snapshots, in the order a screen reader
 * user should hear it. Only the viewer's own builds are announced (the rest
 * of the team has the board labels and the players strip).
 */
export function diffTowerDefense(
  before: TowerDefenseClientState,
  after: TowerDefenseClientState,
  currentUserId: string | null,
): TowerAnnouncement[] {
  const out: TowerAnnouncement[] = [];
  const old = new Map(before.towers.map((t) => [t.id, t]));
  const now = new Map(after.towers.map((t) => [t.id, t]));
  for (const tower of after.towers) {
    if (tower.ownerId !== currentUserId) continue;
    const prev = old.get(tower.id);
    if (!prev) out.push({ kind: 'towerBuilt', tower });
    else if (tower.level > prev.level)
      out.push({ kind: 'towerUpgraded', tower });
  }
  for (const tower of before.towers) {
    if (tower.ownerId === currentUserId && !now.has(tower.id)) {
      out.push({ kind: 'towerSold', tower });
    }
  }
  const wave = after.lastWave;
  if (wave && wave.wave !== before.lastWave?.wave) {
    out.push({
      kind: 'waveResult',
      wave: wave.wave,
      killed: wave.killed,
      total: wave.enemiesTotal,
      health: after.baseHealth,
    });
  }
  if (after.result && after.result !== before.result) {
    out.push({ kind: after.result === 'victory' ? 'won' : 'lost' });
  }
  return out;
}
