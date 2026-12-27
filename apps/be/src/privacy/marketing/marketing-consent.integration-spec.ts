import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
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
import {
  MarketingPreference,
  MarketingPreferenceSchema,
} from './marketing-preference.schema';
import {
  MarketingConsentService,
  POSTAL_ADDRESS_PLACEHOLDER,
} from './marketing-consent.service';

describe('MarketingConsentService (integration)', () => {
  let moduleRef: TestingModule;
  let service: MarketingConsentService;
  let connection: Connection;
  let model: Model<MarketingPreference>;
  const userId = new Types.ObjectId().toHexString();

  beforeAll(async () => {
    process.env.JWT_SECRET ??= 'test-secret-for-marketing-consent-spec';
    moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'privacy-marketing-integration',
        }),
        MongooseModule.forFeature([
          { name: MarketingPreference.name, schema: MarketingPreferenceSchema },
        ]),
      ],
      providers: [MarketingConsentService],
    }).compile();
    service = moduleRef.get(MarketingConsentService);
    connection = moduleRef.get<Connection>(getConnectionToken());
    model = moduleRef.get(getModelToken(MarketingPreference.name));
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await closeTestDatabase(moduleRef);
  });

  beforeEach(async () => {
    await model.deleteMany({});
  });

  it('is opt-in: nothing is allowed by default', async () => {
    const view = await service.get(userId);
    expect(view).toEqual({
      emailMarketing: false,
      emailMarketingUpdatedAt: null,
      pushPromotions: false,
      pushPromotionsUpdatedAt: null,
    });
    expect(await service.canSend(userId, 'email')).toBe(false);
    expect(await service.canSend(userId, 'push')).toBe(false);
  });

  it('consentedUserIds returns only users who granted that channel', async () => {
    const a = new Types.ObjectId().toHexString();
    const b = new Types.ObjectId().toHexString();
    const c = new Types.ObjectId().toHexString();
    await service.update(a, { pushPromotions: true });
    await service.update(b, { emailMarketing: true });
    const push = await service.consentedUserIds([a, b, c, 'not-an-id'], 'push');
    expect([...push]).toEqual([a]);
    const email = await service.consentedUserIds([a, b, c], 'email');
    expect([...email]).toEqual([b]);
    expect((await service.consentedUserIds([], 'push')).size).toBe(0);
  });

  it('stores each channel separately with a timestamp and history', async () => {
    const view = await service.update(userId, { emailMarketing: true });
    expect(view.emailMarketing).toBe(true);
    expect(view.emailMarketingUpdatedAt).not.toBeNull();
    expect(view.pushPromotions).toBe(false);
    expect(await service.canSend(userId, 'email')).toBe(true);
    expect(await service.canSend(userId, 'push')).toBe(false);

    await service.update(userId, { pushPromotions: true });
    // No-op update does not add history.
    await service.update(userId, { pushPromotions: true });
    const row = await model
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean();
    expect(row?.history.map((h) => [h.channel, h.granted, h.source])).toEqual([
      ['email', true, 'settings'],
      ['push', true, 'settings'],
    ]);
  });

  it('unsubscribes by signed link and rejects forged tokens', async () => {
    await service.update(userId, {
      emailMarketing: true,
      pushPromotions: true,
    });
    const token = service.createUnsubscribeToken(userId);
    expect(service.verifyToken(token)).toBe(userId);

    const other = new Types.ObjectId().toHexString();
    const forged = `${Buffer.from(other).toString('base64url')}.${token.split('.')[1]}`;
    await expect(
      service.unsubscribe(forged, 'unsubscribe_link'),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.unsubscribe('garbage', 'one_click'),
    ).rejects.toMatchObject({ status: 400 });

    await service.unsubscribe(token, 'unsubscribe_link');
    const view = await service.get(userId);
    expect(view.emailMarketing).toBe(false);
    // Unsubscribing from email leaves the push choice alone.
    expect(view.pushPromotions).toBe(true);
  });

  it('builds a CAN-SPAM footer and one-click headers', () => {
    const footer = service.emailFooter(userId);
    expect(footer).toContain('/unsubscribe?token=');
    expect(footer).toContain(POSTAL_ADDRESS_PLACEHOLDER);
    const headers = service.listUnsubscribeHeaders(userId);
    expect(headers['List-Unsubscribe']).toMatch(
      /\/privacy\/marketing\/unsubscribe\/one-click\?token=/,
    );
    expect(headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
  });
});
