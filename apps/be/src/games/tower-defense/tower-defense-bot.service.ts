import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import type Redis from 'ioredis';
import { TowerDefenseService } from './tower-defense.service';
import type { TowerDefenseService as ITowerDefenseService } from './tower-defense.service';
import type { GameSessionSummary } from '../sessions/game-sessions.service';
import { GAME_PHASE } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerDefenseState } from '@arcadeum/games-core/games/tower-defense/tower-defense.types';
import {
  TowerDefenseBot,
  type TowerDefenseBotMove,
} from '@arcadeum/games-core/games/tower-defense/tower-defense-bot';
import { getAiMoveDelayMs, isAiVsAiSession } from '../common/ai-vs-ai';
import { BotTurnLock } from '../common/bot-turn-lock';

const MOVE_DELAY_MS = { min: 500, max: 1100 };
/** Pause between the build steps of one turn so players can follow along. */
const BUILD_STEP_DELAY_MS = 450;
/** Safety net: a turn can never need more actions than this. */
const MAX_ACTIONS_PER_TURN = 80;

@Injectable()
export class TowerDefenseBotService extends TowerDefenseBot {
  private readonly logger = new Logger(TowerDefenseBotService.name);
  /** TTL-based single-flight lock so duplicate triggers cannot stack chains. */
  private readonly turnLock: BotTurnLock;

  constructor(
    @Inject(forwardRef(() => TowerDefenseService))
    private readonly towerDefenseService: ITowerDefenseService,
    @Inject('REDIS_CLIENT') redis: Redis | null,
  ) {
    super();
    this.turnLock = new BotTurnLock(60_000, redis);
  }

  isBot(userId: string): boolean {
    return userId.startsWith('bot-');
  }

  async checkAndPlay(session: GameSessionSummary): Promise<void> {
    if (session.status !== 'active') return;
    const state = session.state as unknown as TowerDefenseState | undefined;
    if (!state || state.phase !== GAME_PHASE.PLAYING) return;

    const hasAliveHuman = state.players.some(
      (p) => p.alive && !this.isBot(p.playerId),
    );
    if (!hasAliveHuman && !isAiVsAiSession(session)) {
      await this.towerDefenseService.completeSession(
        session.id,
        session.roomId,
      );
      return;
    }

    const botId = state.playerOrder[state.currentTurnIndex];
    if (!botId || !this.isBot(botId)) return;

    const lockKey = `${session.roomId}:${botId}`;
    if (!(await this.turnLock.tryAcquire(lockKey))) return;

    try {
      let current = session;
      for (let i = 0; i < MAX_ACTIONS_PER_TURN; i++) {
        const cur = current.state as unknown as TowerDefenseState;
        if (
          current.status !== 'active' ||
          cur.phase !== GAME_PHASE.PLAYING ||
          cur.playerOrder[cur.currentTurnIndex] !== botId
        )
          break;

        await this.delay(
          i === 0 ? this.firstDelay(current) : BUILD_STEP_DELAY_MS,
        );

        // A bot with no move must still hand the clock on, never stall.
        const move: TowerDefenseBotMove = this.pickMove(cur, botId) ?? {
          action: 'end_turn',
        };
        current = await this.perform(botId, current.roomId, move);
        if (move.action === 'end_turn') break;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Bot ${botId} failed to play: ${message}`);
    } finally {
      await this.turnLock.release(lockKey);
    }
  }

  private firstDelay(session: GameSessionSummary): number {
    const aiDelay = getAiMoveDelayMs(session);
    if (aiDelay !== null) return aiDelay;
    return (
      MOVE_DELAY_MS.min +
      Math.floor(Math.random() * (MOVE_DELAY_MS.max - MOVE_DELAY_MS.min))
    );
  }

  private perform(
    botId: string,
    roomId: string,
    move: TowerDefenseBotMove,
  ): Promise<GameSessionSummary> {
    switch (move.action) {
      case 'place_tower':
        return this.towerDefenseService.placeTower(botId, roomId, move.payload);
      case 'upgrade_tower':
        return this.towerDefenseService.upgradeTower(
          botId,
          roomId,
          move.payload.towerId,
        );
      default:
        return this.towerDefenseService.endTurn(botId, roomId);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
