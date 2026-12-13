import { ValidationPipe, type ArgumentMetadata } from '@nestjs/common';
import { SyncSoloScoresDto } from './sync-solo-scores.dto';

// Same options as apps/be/src/main.ts so the spec reproduces production 400s.
const pipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
  transformOptions: { enableImplicitConversion: false },
});
const meta: ArgumentMetadata = {
  type: 'body',
  metatype: SyncSoloScoresDto,
};

const record = {
  gameId: 'minesweeper',
  difficulty: 'easy',
  score: 120,
  moves: 30,
  durationMs: 45_000,
  result: 'won',
  sessionId: 'ms_anon_1700000000000',
  timestamp: 1_700_000_000_000,
};

describe('SyncSoloScoresDto (global ValidationPipe)', () => {
  it('accepts the exact payload the web client sends, including usedUndo', async () => {
    const out = (await pipe.transform(
      { records: [{ ...record, usedUndo: false }] },
      meta,
    )) as SyncSoloScoresDto;
    expect(out.records[0].usedUndo).toBe(false);
  });

  it('accepts records without usedUndo and draw results', async () => {
    await expect(
      pipe.transform({ records: [{ ...record, result: 'draw' }] }, meta),
    ).resolves.toBeDefined();
  });

  it('still rejects unknown properties with a 400', async () => {
    await expect(
      pipe.transform({ records: [{ ...record, isAdmin: true }] }, meta),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('rejects a non-boolean usedUndo, bad result, and empty batches', async () => {
    await expect(
      pipe.transform({ records: [{ ...record, usedUndo: 'yes' }] }, meta),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      pipe.transform({ records: [{ ...record, result: 'tie' }] }, meta),
    ).rejects.toMatchObject({ status: 400 });
    await expect(pipe.transform({ records: [] }, meta)).rejects.toMatchObject({
      status: 400,
    });
  });
});
