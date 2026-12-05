import { Test, TestingModule } from '@nestjs/testing';
import {
  MongooseModule,
  getConnectionToken,
  getModelToken,
} from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import {
  closeTestDatabase,
  getSharedMongoUri,
} from '../../test/integration-helpers';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { EconomySettingsService } from '../economy/economy-settings.service';
import {
  DataExportRequest,
  DataExportRequestSchema,
} from './schemas/data-export-request.schema';
import { UserDataCollectorService } from './export/user-data-collector.service';
import { DataExportService } from './data-export.service';
import { ReceiptsService } from '../payments/receipts';
import { AgePolicyService } from '../age-policy';
import { LegalService } from '../legal/legal.service';

// The first collection registers every plan model and builds its indexes.
jest.setTimeout(30_000);

const settings: Record<string, number> = {
  data_export_link_ttl_hours: 48,
  data_export_cooldown_hours: 24,
};

interface ExportJson {
  format: string;
  account: Record<string, unknown> | null;
  collections: Record<string, Array<Record<string, unknown>>>;
}

describe('DataExportService (integration)', () => {
  let moduleRef: TestingModule;
  let service: DataExportService;
  let connection: Connection;
  let userModel: Model<User>;
  let exportModel: Model<DataExportRequest>;

  async function createUser(username: string) {
    return userModel.create({
      email: `${username}@example.com`,
      emailEncrypted: 'cipher',
      passwordHash: 'secret-hash',
      username,
      usernameNormalized: username,
      blockedUsers: [],
    });
  }

  async function waitForStatus(userId: string, status: string) {
    for (let i = 0; i < 50; i++) {
      const view = await service.getStatus(userId);
      if (view.latest?.status === status) return view;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`export never reached ${status}`);
  }

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'privacy-data-export-integration',
        }),
        MongooseModule.forFeature([
          { name: DataExportRequest.name, schema: DataExportRequestSchema },
          { name: User.name, schema: UserSchema },
        ]),
      ],
      providers: [
        DataExportService,
        UserDataCollectorService,
        {
          provide: ReceiptsService,
          useValue: {
            listForUser: jest
              .fn()
              .mockResolvedValue([
                { receiptNumber: 'R-1', amount: 499, currency: 'USD' },
              ]),
          },
        },
        {
          provide: AgePolicyService,
          useValue: {
            exportForUser: jest.fn().mockResolvedValue({
              birthYear: 2000,
              birthMonth: 1,
              declaredAt: '2026-01-01T00:00:00.000Z',
              source: 'signup',
            }),
          },
        },
        {
          provide: LegalService,
          useValue: {
            listForUser: jest
              .fn()
              .mockResolvedValue([
                { version: '2026-11', acceptedAt: '2026-11-01T00:00:00.000Z' },
              ]),
          },
        },
        {
          provide: EconomySettingsService,
          useValue: {
            getNumber: jest.fn((key: string) =>
              Promise.resolve(settings[key] ?? 0),
            ),
          },
        },
      ],
    }).compile();
    service = moduleRef.get(DataExportService);
    connection = moduleRef.get<Connection>(getConnectionToken());
    userModel = moduleRef.get(getModelToken(User.name));
    exportModel = moduleRef.get(getModelToken(DataExportRequest.name));
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await closeTestDatabase(moduleRef);
  });

  beforeEach(async () => {
    await Promise.all(
      Object.values(connection.collections).map((c) => c.deleteMany({})),
    );
  });

  it('generates a JSON export without secrets, downloadable by link', async () => {
    const user = await createUser('alice');
    const other = await createUser('bob');
    const id = String(user._id);
    await connection.collection('friendships').insertOne({
      requesterId: user._id,
      addresseeId: other._id,
      status: 'accepted',
    });
    await connection.collection('gamereplays').insertOne({
      replayId: 'r1',
      players: [
        { id, displayName: 'alice' },
        { id: String(other._id), displayName: 'bob' },
      ],
    });

    await service.request(id);
    const status = await waitForStatus(id, 'ready');
    expect(status.nextAllowedAt).not.toBeNull();

    const link = await service.issueDownloadToken(id, status.latest!.id);
    expect(link.downloadToken).toBeDefined();
    const file = await service.download(link.downloadToken!);
    expect(file.filename).toMatch(
      /^arcadeum-data-export-\d{4}-\d{2}-\d{2}\.json$/,
    );

    const json = JSON.parse(file.body.toString('utf8')) as ExportJson;
    expect(json.format).toBe('arcadeum-personal-data-export');
    expect(json.account?.username).toBe('alice');
    expect(json.account).not.toHaveProperty('passwordHash');
    expect(json.account).not.toHaveProperty('emailEncrypted');
    expect(json.collections.Friendship).toHaveLength(1);
    expect(json.collections.PurchaseReceipt).toEqual([
      { receiptNumber: 'R-1', amount: 499, currency: 'USD' },
    ]);
    expect(json.collections.UserAgeDeclaration[0].birthYear).toBe(2000);
    expect(json.collections.TermsAcceptance).toEqual([
      { version: '2026-11', acceptedAt: '2026-11-01T00:00:00.000Z' },
    ]);
    // Shared replay: only the user's own player entry is exported.
    expect(json.collections.GameReplay[0].players).toEqual([
      { id, displayName: 'alice' },
    ]);
  });

  it('rate limits new requests and rejects bad or rotated links', async () => {
    const user = await createUser('carol');
    const id = String(user._id);
    await service.request(id);
    const ready = await waitForStatus(id, 'ready');
    await expect(service.request(id)).rejects.toMatchObject({ status: 429 });

    const first = await service.issueDownloadToken(id, ready.latest!.id);
    const second = await service.issueDownloadToken(id, ready.latest!.id);
    await expect(service.download(first.downloadToken!)).rejects.toMatchObject({
      status: 404,
    });
    await expect(
      service.download(second.downloadToken!),
    ).resolves.toBeDefined();
    await expect(service.download('x'.repeat(43))).rejects.toMatchObject({
      status: 404,
    });

    // Another user cannot mint a link for this export.
    const mallory = await createUser('mallory');
    await expect(
      service.issueDownloadToken(String(mallory._id), ready.latest!.id),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('expires links and drops the payload', async () => {
    const user = await createUser('dan');
    const id = String(user._id);
    await service.request(id);
    const ready = await waitForStatus(id, 'ready');
    const link = await service.issueDownloadToken(id, ready.latest!.id);

    await exportModel.updateOne(
      { _id: new Types.ObjectId(ready.latest!.id) },
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );
    const result = await service.processDue();
    expect(result.expired).toBe(1);
    await expect(service.download(link.downloadToken!)).rejects.toMatchObject({
      status: 404,
    });
    const row = await exportModel
      .findById(ready.latest!.id)
      .select('+payload')
      .lean();
    expect(row?.status).toBe('expired');
    expect(row?.payload ?? null).toBeNull();
  });
});
