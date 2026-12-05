import { BadRequestException } from '@nestjs/common';
import { LegalService } from './legal.service';

type Row = {
  userId: string;
  version: string;
  source: string;
  acceptedAt: Date;
};

function makeModel(rows: Row[]) {
  const chain = <T>(value: () => T) => ({
    sort: () => chain(value),
    lean: () => chain(value),
    exec: () => Promise.resolve(value()),
  });
  return {
    findOne: jest.fn((q: { userId: string }) =>
      chain(() => {
        const mine = rows.filter((r) => r.userId === q.userId);
        mine.sort((a, b) => b.acceptedAt.getTime() - a.acceptedAt.getTime());
        return mine[0] ?? null;
      }),
    ),
    find: jest.fn((q: { userId: string }) =>
      chain(() =>
        rows
          .filter((r) => r.userId === q.userId)
          .sort((a, b) => a.acceptedAt.getTime() - b.acceptedAt.getTime()),
      ),
    ),
    create: jest.fn((doc: Row) => {
      rows.push(doc);
      return Promise.resolve(doc);
    }),
    deleteMany: jest.fn((q: { userId: string }) => ({
      exec: () => {
        const before = rows.length;
        for (let i = rows.length - 1; i >= 0; i--) {
          if (rows[i].userId === q.userId) rows.splice(i, 1);
        }
        return Promise.resolve({ deletedCount: before - rows.length });
      },
    })),
  };
}

describe('LegalService', () => {
  const now = new Date('2026-12-05T10:00:00Z');
  let rows: Row[];
  let model: ReturnType<typeof makeModel>;
  let service: LegalService;

  beforeEach(() => {
    rows = [];
    model = makeModel(rows);
    // The mock implements only the query methods the service uses.
    service = new LegalService(model as never);
  });

  it('returns nulls when the user never accepted the Terms', async () => {
    await expect(service.getTermsAcceptance('u1')).resolves.toEqual({
      version: null,
      acceptedAt: null,
    });
  });

  it('records an acceptance and returns it as the latest', async () => {
    const res = await service.acceptTerms(
      'u1',
      { version: '2026-12-01', source: 'signup' },
      now,
    );
    expect(res).toEqual({
      version: '2026-12-01',
      acceptedAt: now.toISOString(),
    });
    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'u1', source: 'signup' }),
    );
    await expect(service.getTermsAcceptance('u1')).resolves.toMatchObject({
      version: '2026-12-01',
    });
  });

  it('is idempotent for the same version', async () => {
    await service.acceptTerms('u1', { version: '2026-12-01' }, now);
    await service.acceptTerms('u1', { version: '2026-12-01' }, now);
    expect(model.create).toHaveBeenCalledTimes(1);
  });

  it('keeps a history when a newer version is accepted', async () => {
    await service.acceptTerms('u1', { version: '2026-12-01' }, now);
    const later = new Date('2027-01-10T00:00:00Z');
    await service.acceptTerms('u1', { version: '2027-01-10' }, later);
    const history = await service.listForUser('u1');
    expect(history.map((h) => h.version)).toEqual(['2026-12-01', '2027-01-10']);
    await expect(service.getTermsAcceptance('u1')).resolves.toMatchObject({
      version: '2027-01-10',
    });
  });

  it('defaults the source to prompt', async () => {
    await service.acceptTerms('u1', { version: '2026-12-01' }, now);
    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'prompt' }),
    );
  });

  it('rejects versions dated in the future', async () => {
    await expect(
      service.acceptTerms('u1', { version: '2027-06-01' }, now),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(model.create).not.toHaveBeenCalled();
  });

  it('rejects impossible dates', async () => {
    await expect(
      service.acceptTerms('u1', { version: '2026-13-45' }, now),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('deletes only the given user history', async () => {
    await service.acceptTerms('u1', { version: '2026-12-01' }, now);
    await service.acceptTerms('u2', { version: '2026-12-01' }, now);
    await expect(service.deleteForUser('u1')).resolves.toBe(1);
    await expect(service.getTermsAcceptance('u2')).resolves.toMatchObject({
      version: '2026-12-01',
    });
  });
});
