import { TowerDefenseEngine } from './tower-defense.engine';
import { TowerDefenseBot } from '@arcadeum/games-core/games/tower-defense/tower-defense-bot';
import type { TowerDefenseState } from './tower-defense.types';
import type {
  TowerDefenseDifficulty,
  TowerDefenseMode,
} from './tower-defense.constants';
import type { AiDifficulty } from '@arcadeum/games-core/lib/ai-difficulty';

const ctx = (userId: string) => ({
  userId,
  roomId: 'r1',
  sessionId: 's1',
  timestamp: new Date(),
});

interface Run {
  won: boolean;
  wavesSurvived: number;
}

/** One full bot game; returns the outcome and how many waves were cleared. */
function playBot(
  mode: TowerDefenseMode,
  difficulty: TowerDefenseDifficulty,
  ai: AiDifficulty,
): Run {
  const engine = new TowerDefenseEngine();
  const bot = new TowerDefenseBot();
  let s: TowerDefenseState = engine.initializeState(['bot-0'], {
    options: { theme: 'adventure', mode, difficulty, aiDifficulty: ai },
  });
  let guard = 0;
  while (!engine.isGameOver(s)) {
    if (guard++ > 20_000) throw new Error('game did not terminate');
    const mv = bot.pickMove(s, 'bot-0')!;
    s = engine.executeAction(s, mv.action, ctx('bot-0'), mv.payload).state!;
  }
  return {
    won: s.result === 'victory',
    wavesSurvived: Math.max(
      0,
      (s.lastWave?.wave ?? 1) - (s.result === 'victory' ? 0 : 1),
    ),
  };
}

function winRate(
  mode: TowerDefenseMode,
  difficulty: TowerDefenseDifficulty,
  ai: AiDifficulty,
  n: number,
): number {
  let wins = 0;
  for (let i = 0; i < n; i++) if (playBot(mode, difficulty, ai).won) wins++;
  return wins / n;
}

describe('Tower Defense balance (simulated bot runs)', () => {
  it('the strong bot wins Normal classic, and an easy bot usually does not', () => {
    expect(winRate('classic', 'normal', 'expert', 3)).toBe(1);
    expect(winRate('classic', 'normal', 'easy', 10)).toBeLessThan(0.5);
  });

  it('Hard is winnable for the strong bot but not for the easy bot', () => {
    expect(winRate('classic', 'hard', 'expert', 3)).toBe(1);
    expect(winRate('classic', 'hard', 'easy', 10)).toBeLessThan(0.3);
  });

  it('Easy is clearly gentler than Normal for a weak bot', () => {
    expect(winRate('classic', 'easy', 'easy', 20)).toBeGreaterThan(
      winRate('classic', 'normal', 'easy', 20),
    );
  });

  it('Marathon stays a wall on Normal, even for the strong bot', () => {
    expect(winRate('marathon', 'normal', 'expert', 2)).toBe(0);
  });

  it('endless runs end, and easier levels last longer', () => {
    const easy = playBot('endless', 'easy', 'expert').wavesSurvived;
    const normal = playBot('endless', 'normal', 'expert').wavesSurvived;
    const hard = playBot('endless', 'hard', 'expert').wavesSurvived;
    expect(easy).toBeGreaterThan(normal);
    expect(normal).toBeGreaterThan(hard);
    expect(hard).toBeGreaterThanOrEqual(5);
  });
});
