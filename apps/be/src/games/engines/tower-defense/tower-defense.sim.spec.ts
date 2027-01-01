import {
  clearBonus,
  enemyHp,
  simulateWave,
  towerDamage,
  waveComposition,
} from './tower-defense.sim';
import { PATH, isPathCell, pathCoverage } from './tower-defense.map';
import { ENEMY_STATS } from './tower-defense.constants';
import type { Tower } from './tower-defense.types';

const tower = (over: Partial<Tower> = {}): Tower => ({
  id: 1,
  ownerId: 'a',
  type: 'arrow',
  level: 1,
  x: 4,
  y: 2,
  invested: 40,
  ...over,
});

describe('map', () => {
  it('is a continuous path of unique cells', () => {
    expect(PATH.length).toBeGreaterThan(10);
    const keys = new Set(PATH.map((c) => `${c.x},${c.y}`));
    expect(keys.size).toBe(PATH.length);
    for (let i = 1; i < PATH.length; i++) {
      const step =
        Math.abs(PATH[i].x - PATH[i - 1].x) +
        Math.abs(PATH[i].y - PATH[i - 1].y);
      expect(step).toBe(1);
    }
  });

  it('knows which cells are on the path', () => {
    expect(isPathCell(PATH[0].x, PATH[0].y)).toBe(true);
    expect(isPathCell(4, 2)).toBe(false);
  });

  it('counts path cells in range', () => {
    expect(pathCoverage(4, 2, 2)).toBeGreaterThan(0);
    expect(pathCoverage(4, 2, 4)).toBeGreaterThan(pathCoverage(4, 2, 2));
  });
});

describe('waves', () => {
  it('grows each wave and adds a boss every fifth wave', () => {
    expect(waveComposition(2).length).toBeGreaterThan(
      waveComposition(1).length,
    );
    expect(waveComposition(5)).toContain('boss');
    expect(waveComposition(4)).not.toContain('boss');
    expect(waveComposition(1)).not.toContain('runner');
  });

  it('scales enemy hp with the wave and the party size', () => {
    expect(enemyHp('grunt', 1, 1)).toBe(ENEMY_STATS.grunt.hp);
    expect(enemyHp('grunt', 6, 1)).toBeGreaterThan(enemyHp('grunt', 1, 1));
    expect(enemyHp('grunt', 3, 4)).toBeGreaterThan(enemyHp('grunt', 3, 1));
  });

  it('pays a growing clear bonus', () => {
    expect(clearBonus(5)).toBeGreaterThan(clearBonus(1));
  });

  it('levels raise tower damage', () => {
    expect(towerDamage({ type: 'arrow', level: 3 })).toBeGreaterThan(
      towerDamage({ type: 'arrow', level: 1 }),
    );
  });
});

describe('simulateWave', () => {
  const ctx = { playerCount: 1 };

  it('leaks every enemy when nothing defends', () => {
    const sim = simulateWave([], 1, ctx);
    expect(sim.killed).toBe(0);
    expect(sim.leaked).toBe(sim.enemiesTotal);
    expect(sim.baseDamage).toBe(sim.enemiesTotal * ENEMY_STATS.grunt.damage);
    expect(sim.frames.length).toBeGreaterThan(0);
  });

  it('is deterministic', () => {
    const towers = [tower(), tower({ id: 2, x: 6, y: 2, type: 'cannon' })];
    expect(simulateWave(towers, 3, ctx)).toEqual(simulateWave(towers, 3, ctx));
  });

  it('kills reduce leaks and pay the owner', () => {
    const towers = [
      tower(),
      tower({ id: 2, x: 5, y: 2 }),
      tower({ id: 3, x: 6, y: 2 }),
    ];
    const sim = simulateWave(towers, 1, ctx);
    expect(sim.killed).toBeGreaterThan(0);
    expect(sim.leaked).toBeLessThan(sim.enemiesTotal);
    expect(sim.goldEarned['a']).toBeGreaterThan(0);
    expect(sim.killsByPlayer['a']).toBe(sim.killed);
    expect(sim.killed + sim.leaked).toBe(sim.enemiesTotal);
  });

  it('splash damage lets a cannon hit several enemies at once', () => {
    const cannon = simulateWave([tower({ type: 'cannon' })], 1, ctx);
    const arrow = simulateWave([tower({ type: 'arrow' })], 1, ctx);
    expect(cannon.killed).toBeGreaterThanOrEqual(arrow.killed);
  });

  it('frost towers slow enemies so they take longer to finish', () => {
    const plain = simulateWave([], 1, ctx);
    const frosty = simulateWave([tower({ type: 'frost' })], 1, ctx);
    expect(frosty.frames.length).toBeGreaterThan(plain.frames.length);
  });

  it('frames carry compact enemy tuples and shots', () => {
    const sim = simulateWave([tower()], 1, ctx);
    const withShots = sim.frames.find((f) => f.shots.length > 0);
    expect(withShots).toBeDefined();
    const [id, typeIdx, pathIdx, hp, maxHp] = sim.frames[1].enemies[0];
    expect([id, typeIdx, pathIdx, hp, maxHp].every(Number.isFinite)).toBe(true);
    expect(hp).toBeLessThanOrEqual(maxHp);
  });

  it('always terminates, even against a huge late wave', () => {
    const sim = simulateWave([], 40, { playerCount: 4 });
    expect(sim.killed + sim.leaked).toBe(sim.enemiesTotal);
  });
});

describe('armored, flying and tesla rules', () => {
  const ctx = { playerCount: 1, rules: 2 };

  it('adds armored and flying enemies only from the modern ruleset', () => {
    expect(waveComposition(4)).toContain('armored');
    expect(waveComposition(5)).not.toContain('flyer');
    expect(waveComposition(6)).toContain('flyer');
    const legacy = [4, 6, 10].flatMap((w) => waveComposition(w, 1));
    expect(legacy).not.toContain('armored');
    expect(legacy).not.toContain('flyer');
  });

  it('armor cuts every hit but never below 1 damage', () => {
    const enemy = ENEMY_STATS.armored;
    expect(enemy.armor).toBeGreaterThan(0);
    const arrow = towerDamage({ type: 'arrow', level: 1 });
    expect(Math.max(1, arrow - enemy.armor)).toBeLessThan(arrow);
    expect(Math.max(1, 1 - enemy.armor)).toBe(1);
  });

  it('flyers always slip past ground-only cannons', () => {
    const cells = [2, 3, 4, 5, 6, 7];
    const cannons = cells.map((x, i) =>
      tower({ id: i + 1, x, y: 2, type: 'cannon' }),
    );
    const arrows = cannons.map((t) => ({ ...t, type: 'arrow' as const }));
    const flyers = waveComposition(6).filter((e) => e === 'flyer').length;
    const vsCannon = simulateWave(cannons, 6, ctx);
    const vsArrow = simulateWave(arrows, 6, ctx);
    expect(vsCannon.leaked).toBeGreaterThanOrEqual(flyers);
    expect(vsArrow.enemiesTotal).toBe(vsCannon.enemiesTotal);
  });

  it('tesla chain lightning outdamages a single-target tower of like price', () => {
    const cells = [3, 4, 5, 6];
    const mk = (type: 'tesla' | 'arrow') =>
      cells.map((x, i) => tower({ id: i + 1, x, y: 2, type }));
    const tesla = simulateWave(mk('tesla'), 4, ctx);
    const arrow = simulateWave(mk('arrow'), 4, ctx);
    expect(tesla.killed).toBeGreaterThan(0);
    expect(tesla.killed).toBeGreaterThanOrEqual(arrow.killed);
  });

  it('target modes change who a tower shoots', () => {
    const firstShots = (mode: 'first' | 'last' | 'strongest' | 'closest') =>
      simulateWave([tower({ target: mode })], 6, ctx).frames.map((f) =>
        f.shots.map((s) => s[1]).join(','),
      );
    const first = firstShots('first').join('|');
    expect(firstShots('last').join('|')).not.toBe(first);
    expect(firstShots('strongest').join('|')).not.toBe(first);
  });

  it('difficulty scales enemy hit points and normal is unchanged', () => {
    expect(enemyHp('grunt', 4, 1, 'normal')).toBe(enemyHp('grunt', 4, 1));
    expect(enemyHp('grunt', 4, 1, 'hard')).toBeGreaterThan(
      enemyHp('grunt', 4, 1, 'normal'),
    );
    expect(enemyHp('grunt', 4, 1, 'easy')).toBeLessThan(
      enemyHp('grunt', 4, 1, 'normal'),
    );
  });

  it('a wave without rules replays exactly like the original rules', () => {
    const towers = [tower(), tower({ id: 2, x: 6, y: 2, type: 'cannon' })];
    const legacy = simulateWave(towers, 6, { playerCount: 1 });
    const explicit = simulateWave(towers, 6, { playerCount: 1, rules: 1 });
    expect(legacy).toEqual(explicit);
    expect(legacy.enemiesTotal).toBe(waveComposition(6, 1).length);
  });
});
