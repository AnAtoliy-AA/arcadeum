import 'reflect-metadata';
import { ValidationPipe, type ArgumentMetadata } from '@nestjs/common';
import {
  buildCreatePaymentRequest,
  buildCreateRoomRequest,
  buildSoloScoreSyncRequest,
  buildStatsSyncRequest,
  type SoloScoreSyncRecord,
} from '@arcadeum/games-core/contracts';
import { SyncSoloScoresDto } from '../games/dtos/sync-solo-scores.dto';
import { SyncStatsDto } from '../games/dtos/sync-stats.dto';
import { CreateGameRoomDto } from '../games/dtos/create-game-room.dto';
import { CreatePaymentDto } from '../payments/dto/create-payment.dto';

/**
 * Runs the payloads the web client really builds through the same
 * ValidationPipe options as main.ts (whitelist + forbidNonWhitelisted). A
 * property the DTO does not declare fails here instead of as a silent 400 in
 * production (the `usedUndo` bug on solo-scores/sync).
 */
const pipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
  transformOptions: { enableImplicitConversion: false },
});

function validate(body: unknown, metatype: ArgumentMetadata['metatype']) {
  return pipe.transform(body, { type: 'body', metatype });
}

const soloRecord: SoloScoreSyncRecord = {
  gameId: 'minesweeper',
  difficulty: 'easy',
  score: 120,
  moves: 14,
  durationMs: 9500,
  result: 'won',
  sessionId: 'ms_user_1',
  timestamp: 1_700_000_000_000,
  usedUndo: false,
};

describe('web client payloads vs backend DTOs', () => {
  describe('POST /games/solo-scores/sync', () => {
    it('accepts the records the web store builds, including usedUndo', async () => {
      const body = buildSoloScoreSyncRequest([
        soloRecord,
        { ...soloRecord, sessionId: 'ms_user_2', usedUndo: true },
        { ...soloRecord, sessionId: 'ms_user_3', usedUndo: undefined },
      ]);
      await expect(validate(body, SyncSoloScoresDto)).resolves.toBeDefined();
    });

    it('drops stale local-only fields so they cannot cause a 400', async () => {
      const stale = {
        ...soloRecord,
        synced: true,
        legacyField: 'x',
      } as SoloScoreSyncRecord;
      const body = buildSoloScoreSyncRequest([stale]);
      expect(Object.keys(body.records[0]).sort()).toEqual(
        Object.keys(soloRecord).sort(),
      );
      await expect(validate(body, SyncSoloScoresDto)).resolves.toBeDefined();
    });

    it('would reject an unprojected record with an undeclared property', async () => {
      // Guards the guard: proves the pipe really is strict.
      await expect(
        validate({ records: [{ ...soloRecord, bogus: 1 }] }, SyncSoloScoresDto),
      ).rejects.toThrow();
    });
  });

  describe('POST /games/stats', () => {
    it('accepts won, lost and draw records and drops extra fields', async () => {
      const records = (['won', 'lost', 'draw'] as const).map((result, i) => ({
        gameId: 'tic-tac-toe',
        result,
        timestamp: 1_700_000_000_000 + i,
        sessionId: `s${i}`,
        synced: true,
      }));
      const body = buildStatsSyncRequest(records);
      expect(body.records[0]).not.toHaveProperty('synced');
      await expect(validate(body, SyncStatsDto)).resolves.toBeDefined();
    });
  });

  describe('POST /games/rooms', () => {
    it('accepts a minimal and a full create-room payload', async () => {
      const minimal = buildCreateRoomRequest({
        gameId: 'tic-tac-toe',
        name: 'My room',
        visibility: 'public',
      });
      await expect(validate(minimal, CreateGameRoomDto)).resolves.toBeDefined();

      const full = buildCreateRoomRequest({
        gameId: 'chess',
        name: 'Room',
        visibility: 'private',
        maxPlayers: 4,
        notes: 'gl hf',
        password: 'secret',
        gameOptions: { variant: 'classic', anything: [1, 2] },
      });
      await expect(validate(full, CreateGameRoomDto)).resolves.toBeDefined();
    });
  });

  describe('POST /payments/session', () => {
    it('accepts the payment session payload', async () => {
      const body = buildCreatePaymentRequest({
        amount: 5,
        currency: 'USD',
        description: 'Support Arcadeum',
      });
      await expect(validate(body, CreatePaymentDto)).resolves.toBeDefined();
    });
  });
});
