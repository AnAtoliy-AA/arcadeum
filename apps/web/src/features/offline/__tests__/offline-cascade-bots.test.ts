import { describe, it, expect } from 'vitest';
import { OfflineSession } from '../lib/offline-session';
import { OFFLINE_GAMES } from '../lib/offline-registry';
import { createOfflineRoomId } from '../lib/offline-room';

const CASCADE = 'cascade_v1';

async function newBotOnlySession(): Promise<OfflineSession> {
  const entry = OFFLINE_GAMES[CASCADE];
  const engine = await entry.createEngine();
  const s = new OfflineSession({
    roomId: createOfflineRoomId('cascade'),
    engineId: CASCADE,
    engine,
    humanId: 'player-1',
  });
  // Seed state without start() so runBots' think delay never fires.
  s.state = engine.initializeState(['bot-1', 'bot-2'], {});
  s.status = 'active';
  return s;
}

describe('offline Cascade bot', () => {
  it('maps the client draw event to the engine draw action', () => {
    expect(OFFLINE_GAMES[CASCADE].actions.draw.action).toBe('draw');
  });

  it('only emits actions the engine accepts', async () => {
    const s = await newBotOnlySession();
    const turnId = s.currentTurnPlayerId();
    expect(turnId).toMatch(/^bot-/);
    const decision = await OFFLINE_GAMES[CASCADE].botDecide(
      s.state!,
      s.engine,
      turnId!,
    );
    expect(decision).not.toBeNull();
    expect(['play_card', 'draw']).toContain(decision!.action);
    expect(decision!.action).not.toBe('draw_card');
  });

  it('plays a bot-only game to completion', async () => {
    const s = await newBotOnlySession();
    const entry = OFFLINE_GAMES[CASCADE];
    let moves = 0;
    while (!s.isGameOver() && moves < 2000) {
      const turnId = s.currentTurnPlayerId();
      expect(turnId).toBeTruthy();
      const decision = await entry.botDecide(s.state!, s.engine, turnId!);
      expect(decision).not.toBeNull();
      const res = s.applyAction(turnId!, decision!.action, decision!.payload);
      expect(res).toEqual({ ok: true });
      moves++;
    }
    expect(s.isGameOver()).toBe(true);
    const result = s.engine.getResult(s.state!);
    expect(result.winnerIds.length).toBeGreaterThan(0);
  }, 20_000);
});
