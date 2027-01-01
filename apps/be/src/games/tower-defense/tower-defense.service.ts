import {
  Inject,
  Injectable,
  Logger,
  Optional,
  forwardRef,
} from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import type Redis from 'ioredis';
import { GameRoomsService } from '../rooms/game-rooms.service';
import { GameSessionsService } from '../sessions/game-sessions.service';
import { GamesRealtimeService } from '../games.realtime.service';
import {
  DEFAULT_OPTIONS,
  DIFFICULTIES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  MODES,
  type TargetMode,
  type TowerDefenseDifficulty,
  type TowerDefenseMode,
} from '../engines/tower-defense/tower-defense.constants';
import type {
  PlaceTowerPayload,
  TowerDefenseOptions,
} from '../engines/tower-defense/tower-defense.types';
import { TowerDefenseBotService } from './tower-defense-bot.service';
import { isAiDifficulty } from '../ai-difficulty';
import { BaseGameService } from '../common/base-game.service';

@Injectable()
export class TowerDefenseService extends BaseGameService<TowerDefenseOptions> {
  protected readonly logger = new Logger(TowerDefenseService.name);
  readonly gameId = 'tower_defense_v1';
  readonly gameName = 'Tower Defense';
  readonly minPlayers = MIN_PLAYERS;
  readonly maxPlayers = MAX_PLAYERS;

  constructor(
    roomsService: GameRoomsService,
    sessionsService: GameSessionsService,
    realtimeService: GamesRealtimeService,
    @Inject(forwardRef(() => TowerDefenseBotService))
    botService: TowerDefenseBotService,
    @InjectConnection() mongoConnection: Connection,
    @Optional() @Inject('REDIS_CLIENT') redis?: Redis | null,
  ) {
    super(
      roomsService,
      sessionsService,
      realtimeService,
      botService,
      mongoConnection,
      undefined,
      redis,
    );
  }

  placeTower(userId: string, roomId: string, payload: PlaceTowerPayload) {
    return this.runAction(userId, roomId, 'place_tower', payload);
  }

  upgradeTower(userId: string, roomId: string, towerId: number) {
    return this.runAction(userId, roomId, 'upgrade_tower', { towerId });
  }

  sellTower(userId: string, roomId: string, towerId: number) {
    return this.runAction(userId, roomId, 'sell_tower', { towerId });
  }

  setTarget(
    userId: string,
    roomId: string,
    towerId: number,
    target: TargetMode,
  ) {
    return this.runAction(userId, roomId, 'set_target', { towerId, target });
  }

  endTurn(userId: string, roomId: string) {
    return this.runAction(userId, roomId, 'end_turn', {});
  }

  protected resolveOptions(raw: unknown): TowerDefenseOptions {
    const r = (raw ?? {}) as Partial<{
      theme: string;
      variant: string;
      mode: string;
      difficulty: string;
      aiDifficulty: string;
    }>;
    const mode = (MODES as readonly string[]).includes(r.mode ?? '')
      ? (r.mode as TowerDefenseMode)
      : DEFAULT_OPTIONS.mode;
    const difficulty = (DIFFICULTIES as readonly string[]).includes(
      r.difficulty ?? '',
    )
      ? (r.difficulty as TowerDefenseDifficulty)
      : DEFAULT_OPTIONS.difficulty;
    return {
      difficulty,
      theme: r.theme ?? r.variant ?? DEFAULT_OPTIONS.theme,
      mode,
      aiDifficulty: isAiDifficulty(r.aiDifficulty)
        ? r.aiDifficulty
        : DEFAULT_OPTIONS.aiDifficulty,
    };
  }
}
