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
} from '../../../test/integration-helpers';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../../auth/schemas/refresh-token.schema';
import { EconomySettingsService } from '../../economy/economy-settings.service';
import { MailerService } from '../../support/lib/mailer.service';
import {
  AccountDeletionRequest,
  AccountDeletionRequestSchema,
} from '../schemas/account-deletion-request.schema';
import { AccountErasureService } from '../erasure/account-erasure.service';
import { AccountDeletionService } from '../account-deletion.service';
import { RetentionService } from './retention.service';

jest.setTimeout(30_000);

const DAY = 86_400_000;
const settings: Record<string, number> = {};

function resetSettings() {
  Object.assign(settings, {
    account_deletion_grace_days: 14,
    retention_guest_data_days: 30,
    retention_refresh_token_grace_days: 7,
    retention_engagement_event_days: 395,
    retention_support_contact_days: 730,
    retention_payment_records_days: 3650,
    retention_inactive_account_days: 0,
  });
}

describe('RetentionService (integration)', () => {
  let moduleRef: TestingModule;
  let service: RetentionService;
  let connection: Connection;
  let userModel: Model<User>;
  let requestModel: Model<AccountDeletionRequest>;
  const mailer = { sendTo: jest.fn().mockResolvedValue({ status: 'sent' }) };

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'privacy-retention-integration',
        }),
        MongooseModule.forFeature([
          {
            name: AccountDeletionRequest.name,
            schema: AccountDeletionRequestSchema,
          },
          { name: User.name, schema: UserSchema },
          { name: RefreshToken.name, schema: RefreshTokenSchema },
        ]),
      ],
      providers: [
        RetentionService,
        AccountDeletionService,
        AccountErasureService,
        {
          provide: EconomySettingsService,
          useValue: {
            getNumber: jest.fn((key: string) =>
              Promise.resolve(settings[key] ?? 0),
            ),
          },
        },
        { provide: MailerService, useValue: mailer },
      ],
    }).compile();
    service = moduleRef.get(RetentionService);
    connection = moduleRef.get<Connection>(getConnectionToken());
    userModel = moduleRef.get(getModelToken(User.name));
    requestModel = moduleRef.get(getModelToken(AccountDeletionRequest.name));
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await closeTestDatabase(moduleRef);
  });

  beforeEach(async () => {
    resetSettings();
    mailer.sendTo.mockClear();
    await Promise.all(
      Object.values(connection.collections).map((c) => c.deleteMany({})),
    );
  });

  it('purges stale guest data but keeps recent guests and real users', async () => {
    const old = new Date(Date.now() - 40 * DAY);
    const fresh = new Date(Date.now() - 2 * DAY);
    const stats = connection.collection('playerstats');
    await stats.insertMany([
      { userId: 'anon_1234abcd', updatedAt: old },
      { userId: 'guest_sock1', updatedAt: old },
      { userId: 'anon_5678abcd', updatedAt: fresh },
      { userId: new Types.ObjectId().toHexString(), updatedAt: old },
    ]);
    // Schema without timestamps: the ObjectId time is used.
    await connection.collection('gamehistoryhiddens').insertOne({
      _id: Types.ObjectId.createFromTime(Math.floor(old.getTime() / 1000)),
      userId: 'anon_1234abcd',
    });

    const report = await service.run();
    expect(report.guestData).toBe(3);
    expect(await stats.countDocuments()).toBe(2);
  });

  it('drops expired sessions, old engagement events and support messages', async () => {
    const user = new Types.ObjectId();
    await connection.collection('refresh_tokens').insertMany([
      {
        userId: user,
        tokenHash: 'a',
        rotationParentId: 'root',
        expiresAt: new Date(Date.now() - 10 * DAY),
        revoked: false,
      },
      {
        userId: user,
        tokenHash: 'b',
        rotationParentId: 'root',
        expiresAt: new Date(Date.now() + DAY),
        revoked: false,
      },
    ]);
    await connection.collection('engagementevents').insertMany([
      { userId: 'u', createdAt: new Date(Date.now() - 400 * DAY) },
      { userId: 'u', createdAt: new Date() },
    ]);
    await connection.collection('support_contacts').insertOne({
      email: 'x@example.com',
      createdAt: new Date(Date.now() - 800 * DAY),
    });

    const report = await service.run();
    expect(report.expiredRefreshTokens).toBe(1);
    expect(report.engagementEvents).toBe(1);
    expect(report.supportContacts).toBe(1);
  });

  it('removes payment records of long-deleted accounts only', async () => {
    const gone = await userModel.create({
      email: 'gone@deleted.invalid',
      passwordHash: 'x',
      username: 'deleted_x',
      usernameNormalized: 'deleted_x',
      deletedAt: new Date(Date.now() - 4000 * DAY),
    });
    const active = await userModel.create({
      email: 'active@example.com',
      passwordHash: 'x',
      username: 'active',
      usernameNormalized: 'active',
    });
    const longAgo = new Date(Date.now() - 3700 * DAY);
    await connection.collection('wallettransactions').insertMany([
      { userId: gone._id, createdAt: longAgo },
      { userId: active._id, createdAt: longAgo },
    ]);

    const report = await service.run();
    expect(report.deletedUserPayments).toBe(1);
    expect(
      await connection.collection('wallettransactions').countDocuments(),
    ).toBe(1);
  });

  it('schedules inactive accounts for deletion only when enabled', async () => {
    const idle = await userModel.create({
      email: 'idle@example.com',
      passwordHash: 'x',
      username: 'idle',
      usernameNormalized: 'idle',
    });
    await userModel.collection.updateOne(
      { _id: idle._id },
      { $set: { updatedAt: new Date(Date.now() - 900 * DAY) } },
    );

    expect((await service.run()).inactiveAccountsScheduled).toBe(0);

    settings.retention_inactive_account_days = 730;
    expect((await service.run()).inactiveAccountsScheduled).toBe(1);
    const req = await requestModel.findOne({ userId: idle._id }).lean();
    expect(req?.status).toBe('pending');
    expect(req?.source).toBe('retention');
    expect(mailer.sendTo).toHaveBeenCalledTimes(1);

    // Idempotent: a pending request is not duplicated.
    expect((await service.run()).inactiveAccountsScheduled).toBe(0);
  });
});
