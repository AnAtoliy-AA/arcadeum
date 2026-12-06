import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  GameSession,
  type GameSessionStatus,
} from '../schemas/game-session.schema';
import { GameEngineRegistry } from '../engines/registry/game-engine.registry';
import {
  GameActionContext,
  BaseGameState,
} from '../engines/base/game-engine.interface';
import { OCI_CONNECTION } from '../../common/providers/mongo-connections.provider';
import { enforceStateSizeLimit } from './game-sessions.size-check';
import { KeyedLock } from './session-lock';
import {
  appendChatLog,
  popStateHistory,
  removeChatLog,
} from './game-sessions.doc-mutations';
import {
  appendReplayFrame,
  initialReplayFields,
} from './game-sessions.replay-frames';
import {
  SessionCompletionHooks,
  claimPostMatchProcessing,
  type SessionCompletionListener,
} from './session-completion.hooks';
import {
  applyDeparture,
  applyNoHumansConclusion,
  type DepartureOutcome,
} from './session-conclusion';

export interface GameSessionSummary {
  id: string;
  roomId: string;
  gameId: string;
  engine: string;
  status: GameSessionStatus;
  state: Record<string, unknown>;
  options?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionOptions {
  roomId: string;
  gameId: string;
  playerIds: string[];
  config?: Record<string, unknown>;
  options?: Record<string, unknown>;
}

export interface UpdateSessionStateOptions {
  sessionId: string;
  state: Record<string, unknown>;
  status?: GameSessionStatus;
}

export interface ExecuteActionOptions {
  sessionId: string;
  action: string;
  userId: string;
  payload?: unknown;
}

/**
 * Game Sessions Service
 * Handles game session lifecycle and state management
 */

@Injectable()
export class GameSessionsService {
  private readonly logger = new Logger(GameSessionsService.name);
  private readonly sessionLocks = new KeyedLock();
  private readonly completionHooks = new SessionCompletionHooks();

  constructor(
    @InjectModel(GameSession.name, OCI_CONNECTION)
    private readonly ociSessionModel: Model<GameSession>,
    private readonly engineRegistry: GameEngineRegistry,
  ) {}

  /**
   * Create a new game session
   */
  async createSession(
    options: CreateSessionOptions,
  ): Promise<GameSessionSummary> {
    const {
      roomId,
      gameId,
      playerIds,
      config,
      options: sessionOptions,
    } = options;
    const engine = this.engineRegistry.getEngine(gameId);
    const initialState = engine.initializeState(playerIds, config);
    const session = await this.ociSessionModel.create({
      roomId,
      gameId,
      engine: gameId, // Engine identifier
      state: initialState as unknown as Record<string, unknown>,
      options: sessionOptions,
      ...initialReplayFields(gameId, initialState),
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return this.toSessionSummary(session);
  }

  async findSessionByRoom(roomId: string): Promise<GameSessionSummary | null> {
    if (typeof roomId !== 'string') return null;
    const session = await this.ociSessionModel
      .findOne({ roomId: String(roomId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return session
      ? this.toSessionSummary(session as unknown as GameSession)
      : null;
  }

  async findStaleActiveSessions(
    gameId: string,
    staleThresholdMs: number,
    limit: number = 100,
  ): Promise<GameSessionSummary[]> {
    const sessions = await this.ociSessionModel
      .find({
        gameId,
        status: { $in: ['active', 'inactive'] },
        updatedAt: { $lt: new Date(Date.now() - staleThresholdMs) },
      })
      .limit(limit)
      .lean()
      .exec();
    return sessions.map((s) =>
      this.toSessionSummary(s as unknown as GameSession),
    );
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId: string): Promise<GameSessionSummary> {
    const session = await this.ociSessionModel
      .findById(sessionId)
      .lean()
      .exec();
    if (!session)
      throw new NotFoundException(`Session not found: ${sessionId}`);
    return this.toSessionSummary(session as unknown as GameSession);
  }

  async updateSessionState(
    options: UpdateSessionStateOptions,
  ): Promise<GameSessionSummary> {
    const { sessionId, state, status } = options;
    const session = await this.ociSessionModel.findById(sessionId).exec();
    if (!session)
      throw new NotFoundException(`Session not found: ${sessionId}`);
    session.state = state;
    session.markModified('state');
    if (status) session.status = status;
    enforceStateSizeLimit(session, sessionId, this.logger);
    session.updatedAt = new Date();
    await session.save();
    return this.toSessionSummary(session);
  }

  async pushChatLog(
    roomId: string,
    userId: string,
    message: string,
    scope: string,
    senderName?: string,
  ): Promise<GameSessionSummary | null> {
    const session = await this.findLatestSessionDoc(roomId);
    if (!session) return null;
    appendChatLog(session, userId, message, scope, senderName);
    await session.save();
    return this.toSessionSummary(session);
  }

  async deleteChatLog(
    roomId: string,
    callerId: string,
    messageId: string,
  ): Promise<GameSessionSummary | null> {
    const session = await this.findLatestSessionDoc(roomId);
    if (!session || !removeChatLog(session, callerId, messageId)) return null;
    await session.save();
    return this.toSessionSummary(session);
  }

  private findLatestSessionDoc(roomId: string) {
    return this.ociSessionModel
      .findOne({ roomId })
      .sort({ createdAt: -1 })
      .exec();
  }

  /** Execute a player action; fires completion hooks when it ends the game. */
  async executeAction(
    options: ExecuteActionOptions,
  ): Promise<GameSessionSummary> {
    const summary = await this.runExecuteAction(options);
    if (summary.status === 'completed') {
      await this.completionHooks.notify(summary, this.logger);
    }
    return summary;
  }

  onSessionCompleted(listener: SessionCompletionListener): void {
    this.completionHooks.register(listener);
  }

  claimPostMatchProcessing(sessionId: string): Promise<boolean> {
    return claimPostMatchProcessing(this.ociSessionModel, sessionId);
  }
  private async runExecuteAction(
    options: ExecuteActionOptions,
  ): Promise<GameSessionSummary> {
    const { sessionId, action, userId, payload } = options;
    const release = await this.sessionLocks.acquire(sessionId);
    try {
      const session = await this.ociSessionModel.findById(sessionId).exec();

      if (!session) {
        throw new NotFoundException(`Session not found: ${sessionId}`);
      }

      if (session.status !== 'active') {
        throw new BadRequestException('Session is not active');
      }

      // Get the game engine
      const engine = this.engineRegistry.getEngine(session.gameId);

      // Self-heal any drifted state before validation/execution. Engines opt in
      // via the optional normalizeState hook; must be idempotent.
      if (engine.normalizeState) {
        session.state = engine.normalizeState(
          session.state as unknown as BaseGameState,
        );
        session.markModified('state');
      }

      // Create action context
      const context: GameActionContext = {
        userId,
        roomId: session.roomId,
        sessionId: session._id.toString(),
        timestamp: new Date(),
      };

      // Execute the action (engines validate internally and return errorResult
      // with the actual error message on failure).
      const result = engine.executeAction(
        session.state as unknown as BaseGameState,
        action,
        context,
        payload,
      );

      if (!result.success) {
        throw new BadRequestException(result.error || 'Invalid action');
      }

      // Update session with new state
      if (result.state) {
        session.state = result.state;
        session.markModified('state');
        appendReplayFrame(session, action, userId, context.timestamp);
      }

      // Check if game is over
      if (engine.isGameOver(result.state as unknown as BaseGameState)) {
        session.status = 'completed';
        (result.state as unknown as BaseGameState).gameResult =
          engine.getResult(result.state as unknown as BaseGameState);
      }

      // Safety valve: strip stateHistory if document is approaching BSON limit
      enforceStateSizeLimit(session, sessionId, this.logger);

      session.updatedAt = new Date();

      await session.save();

      return this.toSessionSummary(session);
    } finally {
      release();
    }
  }

  /**
   * Revert session state to the previous snapshot (undo).
   * Returns the updated session or null if no history exists.
   */
  async revertToPreviousState(
    sessionId: string,
  ): Promise<GameSessionSummary | null> {
    const session = await this.ociSessionModel.findById(sessionId).exec();
    if (!session || !popStateHistory(session)) return null;
    await session.save();
    return this.toSessionSummary(session);
  }

  /** Get sanitized state for a specific player */
  async getSanitizedStateForPlayer(
    sessionId: string,
    playerId: string,
  ): Promise<unknown> {
    const session = await this.ociSessionModel
      .findById(sessionId)
      .select('gameId state')
      .lean()
      .exec();

    if (!session) {
      throw new NotFoundException(`Session not found: ${sessionId}`);
    }

    const engine = this.engineRegistry.getEngine(session.gameId);

    return engine.sanitizeStateForPlayer(
      session.state as unknown as BaseGameState,
      playerId,
    );
  }

  /**
   * Sanitize an already-loaded session summary for a specific player without
   * an extra DB read. Use during broadcast paths where the freshly-saved
   * session is in hand.
   */
  sanitizeSummaryForPlayer(
    session: GameSessionSummary,
    playerId: string,
  ): unknown {
    const engine = this.engineRegistry.getEngine(session.gameId);
    return engine.sanitizeStateForPlayer(
      session.state as unknown as BaseGameState,
      playerId,
    );
  }

  /** Get available actions for a player */
  async getAvailableActions(
    sessionId: string,
    playerId: string,
  ): Promise<string[]> {
    const session = await this.ociSessionModel
      .findById(sessionId)
      .select('gameId state')
      .lean()
      .exec();

    if (!session) {
      throw new NotFoundException(`Session not found: ${sessionId}`);
    }

    const engine = this.engineRegistry.getEngine(session.gameId);

    return engine.getAvailableActions(
      session.state as unknown as BaseGameState,
      playerId,
    );
  }

  /** Check if game is over */
  async isGameOver(sessionId: string): Promise<boolean> {
    const session = await this.ociSessionModel
      .findById(sessionId)
      .select('gameId state')
      .lean()
      .exec();

    if (!session) {
      throw new NotFoundException(`Session not found: ${sessionId}`);
    }

    const engine = this.engineRegistry.getEngine(session.gameId);

    return engine.isGameOver(session.state as unknown as BaseGameState);
  }

  /** Get winners if game is over */
  async getWinners(sessionId: string): Promise<string[]> {
    const session = await this.ociSessionModel
      .findById(sessionId)
      .select('gameId state')
      .lean()
      .exec();

    if (!session) {
      throw new NotFoundException(`Session not found: ${sessionId}`);
    }

    const engine = this.engineRegistry.getEngine(session.gameId);

    return engine.getWinners(session.state as unknown as BaseGameState);
  }

  /** Player left mid-game: remove/abort/forfeit, then completion hooks. */
  async departPlayer(
    sessionId: string,
    playerId: string,
    options: { allowForfeit: boolean },
  ): Promise<GameSessionSummary | null> {
    const release = await this.sessionLocks.acquire(sessionId);
    let outcome: DepartureOutcome;
    let summary: GameSessionSummary | null = null;
    try {
      const session = await this.ociSessionModel.findById(sessionId).exec();
      if (!session) return null;
      const engine = this.engineRegistry.getEngine(session.gameId);
      outcome = applyDeparture(session, engine, playerId, options.allowForfeit);
      if (outcome === 'updated') {
        enforceStateSizeLimit(session, sessionId, this.logger);
        await session.save();
      }
      summary = this.toSessionSummary(session);
    } finally {
      release();
    }
    if (outcome === 'forfeit') {
      try {
        return await this.executeAction({
          sessionId,
          userId: playerId,
          action: 'forfeit',
        });
      } catch (err) {
        this.logger.warn(
          `Forfeit on leave failed for session ${sessionId} player ${playerId}: ${(err as Error).message}`,
        );
        return summary;
      }
    }
    if (outcome === 'updated' && summary.status === 'completed') {
      await this.completionHooks.notify(summary, this.logger);
    }
    return summary;
  }

  /** No human left playing: bots win, completion hooks record the rest. */
  async concludeWithoutHumans(
    sessionId: string,
  ): Promise<GameSessionSummary | null> {
    const release = await this.sessionLocks.acquire(sessionId);
    let summary: GameSessionSummary | null = null;
    try {
      const session = await this.ociSessionModel.findById(sessionId).exec();
      if (!session || session.status !== 'active') return null;
      applyNoHumansConclusion(session);
      await session.save();
      summary = this.toSessionSummary(session);
    } finally {
      release();
    }
    await this.completionHooks.notify(summary, this.logger);
    return summary;
  }

  // ========== Private Helper Methods ==========

  private toSessionSummary(session: GameSession): GameSessionSummary {
    return {
      id: session._id.toString(),
      roomId: session.roomId,
      gameId: session.gameId,
      engine: session.engine,
      status: session.status,
      state: session.state,
      options: session.options,
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    };
  }
}
