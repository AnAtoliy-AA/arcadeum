import { PATH_WAYPOINTS } from './tower-defense.constants';

export interface Cell {
  x: number;
  y: number;
}

/** Expands the waypoint corners into the full ordered list of path cells. */
export function buildPath(
  waypoints: ReadonlyArray<readonly [number, number]> = PATH_WAYPOINTS,
): Cell[] {
  const cells: Cell[] = [];
  for (let i = 0; i < waypoints.length; i++) {
    const [x, y] = waypoints[i];
    if (i === 0) {
      cells.push({ x, y });
      continue;
    }
    const [px, py] = waypoints[i - 1];
    const dx = Math.sign(x - px);
    const dy = Math.sign(y - py);
    let cx = px;
    let cy = py;
    while (cx !== x || cy !== y) {
      cx += dx;
      cy += dy;
      cells.push({ x: cx, y: cy });
    }
  }
  return cells;
}

/** The enemy path (computed once; the map is fixed). */
export const PATH: readonly Cell[] = buildPath();

const PATH_KEYS = new Set(PATH.map((c) => `${c.x},${c.y}`));

export function isPathCell(x: number, y: number): boolean {
  return PATH_KEYS.has(`${x},${y}`);
}

/** Squared Euclidean distance between two cells. */
export function distSq(a: Cell, b: Cell): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** How many path cells a tower of `range` placed at (x, y) can reach. */
export function pathCoverage(x: number, y: number, range: number): number {
  const r2 = range * range;
  let n = 0;
  for (const c of PATH) if (distSq({ x, y }, c) <= r2) n++;
  return n;
}
