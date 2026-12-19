import { TowerDefenseEngine } from './tower-defense.engine';
import { TowerDefenseBot } from '@arcadeum/games-core/games/tower-defense/tower-defense-bot';
import type { TowerDefenseState } from './tower-defense.types';
import type { AiDifficulty } from '@arcadeum/games-core/lib/ai-difficulty';

const ctx = (userId: string) => ({
  userId,
  roomId: 'r1',
  sessionId: 's1',
  timestamp: new Date(),
});

function newGame(
  players: string[],
  mode: 'quick' | 'classic' | 'marathon',
  aiDifficulty: AiDifficulty,
): TowerDefenseState {
  const engine = new TowerDefenseEngine();
  const s = engine.initializeState(players, {
    options: { theme: 'adventure', mode, aiDifficulty },
  });
  s.currentTurnIndex = 0;
  s.roundStarterIndex = 0;
  return s;
}

describe('TowerDefenseBot', () => {
  const engine = new TowerDefenseEngine();
  const bot = new TowerDefenseBot();

  it('does nothing when it is not the bot turn', () => {
    const s = newGame(['bot-1', 'h'], 'classic', 'expert');
    expect(bot.pickMove(s, 'h')).toBeNull();
  });

  it('builds a tower first when it can afford one', () => {
    const s = newGame(['bot-1'], 'classic', 'expert');
    expect(bot.pickMove(s, 'bot-1')?.action).toBe('place_tower');
  });

  it('ends the turn when it cannot afford anything', () => {
    const s = newGame(['bot-1'], 'classic', 'expert');
    s.players[0].gold = 0;
    expect(bot.pickMove(s, 'bot-1')).toEqual({ action: 'end_turn' });
  });

  it('upgrades once the board has towers and gold is plentiful', () => {
    let s = newGame(['bot-1'], 'classic', 'expert');
    s.players[0].gold = 100_000;
    const actions = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const mv = bot.pickMove(s, 'bot-1')!;
      actions.add(mv.action);
      if (mv.action === 'end_turn') break;
      s = engine.executeAction(s, mv.action, ctx('bot-1'), mv.payload).state!;
    }
    expect(actions.has('place_tower')).toBe(true);
    expect(actions.has('upgrade_tower')).toBe(true);
  });

  const cases: Array<['quick' | 'classic' | 'marathon', number, AiDifficulty]> =
    [
      ['quick', 1, 'easy'],
      ['quick', 2, 'medium'],
      ['classic', 4, 'hard'],
      ['classic', 1, 'expert'],
      ['marathon', 2, 'beginner'],
      ['marathon', 3, 'expert'],
    ];
  it.each(cases)(
    'plays a full %s game with %i bot(s) on %s using only legal moves',
    (mode, count, difficulty) => {
      const ids = Array.from({ length: count }, (_, i) => `bot-${i}`);
      let s = newGame(ids, mode, difficulty);
      let guard = 0;
      while (!engine.isGameOver(s)) {
        if (guard++ > 5000) throw new Error('game did not terminate');
        const id = s.playerOrder[s.currentTurnIndex];
        const mv = bot.pickMove(s, id);
        expect(mv).not.toBeNull();
        expect(engine.validateAction(s, mv!.action, ctx(id), mv!.payload)).toBe(
          true,
        );
        const res = engine.executeAction(s, mv!.action, ctx(id), mv!.payload);
        expect(res.success).toBe(true);
        s = res.state!;
      }
      expect(['victory', 'defeat']).toContain(s.result);
    },
  );

  it('a strong bot clears the quick mode', () => {
    let wins = 0;
    for (let i = 0; i < 5; i++) {
      let s = newGame(['bot-0'], 'quick', 'expert');
      while (!engine.isGameOver(s)) {
        const mv = bot.pickMove(s, 'bot-0')!;
        s = engine.executeAction(s, mv.action, ctx('bot-0'), mv.payload).state!;
      }
      if (s.result === 'victory') wins++;
    }
    expect(wins).toBe(5);
  });
});
