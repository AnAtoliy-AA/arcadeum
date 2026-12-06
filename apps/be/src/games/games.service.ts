import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { ChatScope } from './engines/base/game-engine.interface';
import { GameRoomsService } from './rooms/game-rooms.service';
import { GameRoomsBotService } from './rooms/game-rooms.bot.service';
import { GameSessionsService } from './sessions/game-sessions.service';
import { GameSessionsArchiveService } from './sessions/game-sessions.archive.service';
import { GamesHistoryFacade } from './games-history.facade';
import { GamesRealtimeService } from './games.realtime.service';
import { GameUtilitiesService } from './utilities/game-utilities.service';
import { AuthService } from '../auth/auth.service';
import { GameRuleVisibilityService } from '../admin/game-visibility/game-rule-visibility.service';
import { CreateGameRoomDto } from './dtos/create-game-room.dto';
import { JoinGameRoomDto } from './dtos/join-game-room.dto';
import { LeaveGameRoomDto } from './dtos/leave-game-room.dto';
import { DeleteGameRoomDto } from './dtos/delete-game-room.dto';
import { StartGameDto } from './dtos/start-game.dto';
import { StartGameSessionResult } from './games.types';
import { ListRoomsFilters } from './rooms/game-rooms.types';
import { GameRoomsQuickplayService } from './rooms/game-rooms.quickplay.service';
import { SeaBattleService } from './sea-battle/sea-battle.service';
import { CriticalService } from './critical/critical.service';
import { GamesLeaderboardSyncService } from './games.leaderboard-sync.service';
import { stripDisabledRules } from './games.service-rules';
import {
  sanitizeSessionForPlayer,
  touchEngineSession,
  type RematchHistoryOptions,
} from './games.service-helpers';
@Injectable()
export class GamesService {
  private readonly logger = new Logger(GamesService.name);

  constructor(
    private readonly roomsService: GameRoomsService,
    private readonly botService: GameRoomsBotService,
    private readonly sessionsService: GameSessionsService,
    private readonly archiveService: GameSessionsArchiveService,
    private readonly historyFacade: GamesHistoryFacade,
    private readonly realtimeService: GamesRealtimeService,
    private readonly utilities: GameUtilitiesService,
    private readonly authService: AuthService,
    private readonly roomsQuickplayService: GameRoomsQuickplayService,
    @Inject(forwardRef(() => SeaBattleService))
    private readonly seaBattleService: SeaBattleService,
    @Inject(forwardRef(() => CriticalService))
    private readonly criticalService: CriticalService,
    private readonly leaderboardSync: GamesLeaderboardSyncService,
    private readonly ruleVisibility: GameRuleVisibilityService,
  ) {}
  // ========== Room Operations ==========
  async createRoom(userId: string, dto: CreateGameRoomDto) {
    const room = await this.roomsService.createRoom(userId, dto);
    this.realtimeService.emitRoomCreated(room);
    return room;
  }
  async updateRoomCapacity(
    roomId: string,
    userId: string,
    maxPlayers: number,
    isAdmin: boolean,
  ) {
    const updated = await this.roomsService.updateRoomCapacity(
      roomId,
      userId,
      maxPlayers,
      isAdmin,
    );
    this.realtimeService.emitRoomUpdated(updated);
    return updated;
  }
  async countHostRooms(userId: string) {
    return this.roomsService.countHostRooms(userId);
  }
  async quickplay(
    userId: string,
    gameId: string,
    variant?: string,
    theme?: string,
  ) {
    return this.roomsQuickplayService.createQuickplayRoom(
      userId,
      gameId,
      variant,
      theme,
    );
  }

  async findHumanMatch(
    userId: string,
    gameId: string,
    variant?: string,
    theme?: string,
  ) {
    return this.roomsQuickplayService.findHumanMatch(
      userId,
      gameId,
      variant,
      theme,
    );
  }

  async listRooms(filters: ListRoomsFilters = {}, viewerId?: string) {
    return this.roomsService.listRooms(filters, viewerId);
  }
  async getRoom(roomId: string, userId?: string) {
    return this.roomsService.getRoom(roomId, userId);
  }
  async findRoomByInviteCode(code: string, viewerId?: string) {
    return this.roomsService.findByInviteCode(code, viewerId);
  }

  async getRoomSession(roomId: string, userId?: string) {
    const room = await this.roomsService.getRoom(roomId, userId);
    let session = await this.sessionsService.findSessionByRoom(roomId);

    if (session && userId) {
      try {
        session = sanitizeSessionForPlayer(
          this.sessionsService,
          session,
          userId,
        );
      } catch (err) {
        this.logger.warn(
          `Sanitization failed for user ${userId} in room ${roomId}: ${err}`,
        );
      }
    }

    return { room, session };
  }

  async joinRoom(dto: JoinGameRoomDto, userId: string, prevAnonId?: string) {
    const result = await this.roomsService.joinRoom(dto, userId, prevAnonId);
    const room = result.room;

    // Broadcast join event if new player
    if (result.added) {
      this.realtimeService.emitPlayerJoined(room, userId);
    }

    let session = dto.roomId
      ? await this.sessionsService.findSessionByRoom(dto.roomId)
      : null;

    // If not in OCI, try to load from Atlas (player rejoin after exit)
    if (!session && dto.roomId) {
      session = await this.archiveService.loadSessionFromAtlas(dto.roomId);
      if (session) {
        this.logger.log(
          `Loaded session ${session.id} from Atlas for room ${dto.roomId}`,
        );
      }
    }

    // Trigger bot if exists
    if (session) {
      await touchEngineSession(
        session,
        this.seaBattleService,
        this.criticalService,
      );
    }

    return { room, session };
  }

  async leaveRoom(dto: LeaveGameRoomDto, userId: string) {
    const kicked = Boolean(dto.kickedBy);
    // A player leaving on their own concludes their part of the match while
    // the room still lists them, so post-match sees the full roster. Kicks
    // are validated by the room service first and never forfeit for the
    // target (a host must not win by kicking the opponent).
    if (!kicked) await this.concludeDeparture(dto.roomId, userId, true);
    const result = await this.roomsService.leaveRoom(dto, userId);
    if (kicked) await this.concludeDeparture(dto.roomId, userId, false);

    await this.leaderboardSync.syncInMatch([userId], false);

    this.realtimeService.emitPlayerLeft(
      result.room,
      userId,
      result.deleted,
      result.kicked,
    );

    return result;
  }

  async deleteRoom(dto: DeleteGameRoomDto, userId: string) {
    // Host closing the room mid-game counts as the host leaving.
    const room = await this.roomsService.getRoomRaw(dto.roomId);
    if (room?.hostId === userId) {
      await this.concludeDeparture(dto.roomId, userId, true);
    }
    const result = await this.roomsService.deleteRoom(dto, userId);
    this.realtimeService.emitRoomDeleted(dto.roomId);
    return result;
  }

  /**
   * Route a mid-game departure through the session's completion pipeline
   * (forfeit / abort / removePlayer). A session the departure did not end
   * is archived and dropped from OCI as before.
   */
  private async concludeDeparture(
    roomId: string,
    userId: string,
    allowForfeit: boolean,
  ): Promise<void> {
    const session = await this.sessionsService.findSessionByRoom(roomId);
    if (!session || session.status !== 'active') return;
    const updated = await this.sessionsService.departPlayer(
      session.id,
      userId,
      { allowForfeit },
    );
    if (
      updated?.status === 'active' &&
      updated.updatedAt !== session.updatedAt
    ) {
      await this.archiveService.archiveSessionToAtlas(updated);
      await this.archiveService.deleteSessionFromOci(updated.id);
    }
  }

  async startGameSession(
    dto: StartGameDto,
    userId: string,
  ): Promise<StartGameSessionResult> {
    const { roomId } = dto;
    const room = await this.roomsService.getRoom(roomId, userId);

    if (room.hostId !== userId) {
      throw new Error('Only the host can start the game');
    }

    const playerIds = await this.roomsService.getRoomParticipants(roomId);

    const session = await this.sessionsService.createSession({
      roomId,
      gameId: room.gameId,
      playerIds,
      config: { engine: dto.engine, ...room.gameOptions },
    });

    await this.roomsService.updateRoomStatus(
      roomId,
      'in_progress',
      playerIds.length,
    );
    const updatedRoom = { ...room, status: 'in_progress' as const };

    await this.leaderboardSync.syncInMatch(playerIds, true);

    await this.realtimeService.emitGameStarted(updatedRoom, session, (s, pId) =>
      sanitizeSessionForPlayer(this.sessionsService, s, pId),
    );

    return { room: updatedRoom, session };
  }

  async getSanitizedState(sessionId: string, playerId: string) {
    return this.sessionsService.getSanitizedStateForPlayer(sessionId, playerId);
  }

  async getAvailableActions(sessionId: string, playerId: string) {
    return this.sessionsService.getAvailableActions(sessionId, playerId);
  }

  async revertLastMove(sessionId: string) {
    return this.sessionsService.revertToPreviousState(sessionId);
  }

  async listHistoryForUser(
    userId: string,
    options?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      grouped?: boolean;
    },
  ) {
    return this.historyFacade.listHistoryForUser(userId, options);
  }
  async getHistoryEntry(userId: string, roomId: string) {
    return this.historyFacade.getHistoryEntry(userId, roomId);
  }
  async getRoomResult(roomId: string) {
    return this.historyFacade.getRoomResult(roomId);
  }
  async hideHistoryEntry(userId: string, roomId: string) {
    return this.historyFacade.hideHistoryEntry(userId, roomId);
  }

  async getPlayerStats(userId: string) {
    return this.historyFacade.getPlayerStats(userId);
  }

  async syncPlayerStats(
    userId: string,
    records: Array<{
      gameId: string;
      result: 'won' | 'lost' | 'draw';
      timestamp: number;
      sessionId: string;
    }>,
  ) {
    return this.historyFacade.syncPlayerStats(userId, records);
  }

  async getLeaderboard(
    limit?: number,
    offset?: number,
    gameId?: string,
    opponentType: 'all' | 'pvp' | 'bot' = 'all',
  ) {
    return this.historyFacade.getLeaderboard(
      limit,
      offset,
      gameId,
      opponentType,
    );
  }

  async getHeadToHead(userId1: string, userId2: string, gameId?: string) {
    return this.historyFacade.getHeadToHead(userId1, userId2, gameId);
  }

  async getTrends(userId: string, gameId?: string, limit = 10) {
    return this.historyFacade.getTrends(userId, gameId, limit);
  }

  async createRematchFromHistory(
    userId: string,
    roomId: string,
    participantIds: string[],
    options?: RematchHistoryOptions,
  ): Promise<{ id: string; pending: boolean; pendingUserIds: string[] }> {
    return this.historyFacade.createRematchFromHistory(
      userId,
      roomId,
      participantIds,
      options,
    );
  }

  async postHistoryNote(
    roomId: string,
    userId: string,
    message: string,
    scope: ChatScope = 'all',
    isAuthenticated = false,
  ) {
    await this.historyFacade.postHistoryNote(
      roomId,
      userId,
      message,
      scope,
      (s, pId) => sanitizeSessionForPlayer(this.sessionsService, s, pId),
      isAuthenticated,
    );
  }

  async postRoomChat(
    roomId: string,
    userId: string,
    senderName: string,
    message: string,
    scope: string,
  ) {
    return this.roomsService.postRoomChat(
      roomId,
      userId,
      senderName,
      message,
      scope,
    );
  }

  async deleteRoomChatMessage(
    roomId: string,
    callerId: string,
    messageId: string,
  ) {
    return this.roomsService.deleteRoomChatMessage(roomId, callerId, messageId);
  }

  async findSessionByRoom(roomId: string) {
    const session = await this.sessionsService.findSessionByRoom(roomId);
    if (session) {
      await touchEngineSession(
        session,
        this.seaBattleService,
        this.criticalService,
      );
    }
    return session;
  }

  async ensureParticipant(roomId: string, userId: string) {
    const added = await this.roomsService.ensureParticipant(roomId, userId);
    const room = await this.roomsService.getRoom(roomId, userId);
    if (added) this.realtimeService.emitPlayerJoined(room, userId);
    return room;
  }

  async validateUserIds(userIds: string[]) {
    return this.utilities.validateUserIds(userIds);
  }

  async updateRoomOptions(
    roomId: string,
    userId: string,
    options: Record<string, unknown>,
  ) {
    try {
      const room = await this.roomsService.getRoom(roomId);
      const ruleMap = await this.ruleVisibility.getRulesForGame(room.gameId);
      stripDisabledRules(options, ruleMap);
    } catch (err) {
      this.logger.warn(
        `Rule stripping failed for room ${roomId}: ${err}. Proceeding without stripping.`,
      );
    }
    const updated = await this.roomsService.updateRoomOptions(
      roomId,
      userId,
      options,
    );
    this.realtimeService.emitRoomUpdated(updated);
    return updated;
  }

  async reorderParticipants(
    roomId: string,
    userId: string,
    newOrder: string[],
  ) {
    const room = await this.roomsService.reorderParticipants(
      roomId,
      userId,
      newOrder,
    );
    this.realtimeService.emitRoomUpdate(room);
    return room;
  }

  async addBotToRoom(roomId: string, hostId: string) {
    const room = await this.botService.addBotToRoom(roomId, hostId);
    this.realtimeService.emitRoomUpdate(room);
    return room;
  }
  async removeBotFromRoom(roomId: string, hostId: string, botId: string) {
    const room = await this.botService.removeBotFromRoom(roomId, hostId, botId);
    this.realtimeService.emitRoomUpdate(room);
    return room;
  }
}
