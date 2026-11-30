import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import { MailerService } from '../../../support/lib/mailer.service';
import { ReceiptsModule } from '../receipts.module';
import { ReceiptsService } from '../receipts.service';
import { CheckoutConsentService } from './checkout-consent.service';
import {
  CheckoutConsent,
  type CheckoutConsentDocument,
} from '../schemas/checkout-consent.schema';
import {
  ArcRiskAcknowledgement,
  type ArcRiskAcknowledgementDocument,
} from '../schemas/arc-risk-acknowledgement.schema';
import {
  closeTestDatabase,
  getSharedMongoUri,
} from '../../../../test/integration-helpers';
import { AgeCapabilityGuard } from '../../../age-policy';

describe('CheckoutConsentService (integration)', () => {
  let moduleRef: TestingModule;
  let consent: CheckoutConsentService;
  let receipts: ReceiptsService;
  let consentModel: Model<CheckoutConsentDocument>;
  let ackModel: Model<ArcRiskAcknowledgementDocument>;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'checkout-consent-integration',
        }),
        ReceiptsModule,
      ],
    })
      // AgePolicyModule is global in the app; this module-level test stubs it.
      .overrideGuard(AgeCapabilityGuard)
      .useValue({ canActivate: () => true })
      .overrideProvider(MailerService)
      .useValue({ sendTo: jest.fn() })
      .compile();

    consent = moduleRef.get(CheckoutConsentService);
    receipts = moduleRef.get(ReceiptsService);
    consentModel = moduleRef.get(getModelToken(CheckoutConsent.name));
    ackModel = moduleRef.get(getModelToken(ArcRiskAcknowledgement.name));
    await consentModel.syncIndexes();
    await ackModel.syncIndexes();
  }, 60_000);

  afterAll(async () => {
    await closeTestDatabase(moduleRef);
  }, 30_000);

  afterEach(async () => {
    await consentModel.deleteMany({});
    await ackModel.deleteMany({});
  });

  const userId = () => new Types.ObjectId().toString();

  it('records a consent once per reference and returns it for the receipt', async () => {
    const u = userId();
    const input = {
      userId: u,
      channel: 'paypal_gems' as const,
      reference: 'ORDER-1',
      subjectKind: 'gems' as const,
      subjectId: 'pkg-1',
    };
    await consent.record(input);
    await consent.record(input);
    expect(await consentModel.countDocuments()).toBe(1);

    const forReceipt = await consent.forReference('ORDER-1');
    expect(forReceipt?.withdrawalWaiverAcceptedAt).toBeInstanceOf(Date);
    expect(forReceipt?.virtualCurrencyNoticeAcceptedAt).toBeInstanceOf(Date);
    expect(forReceipt?.termsVersion).toBe('2026-11');
  });

  it('matches the latest ARC consent by user and item', async () => {
    const u = userId();
    await consent.record({
      userId: u,
      channel: 'arc',
      reference: 'sess-1',
      subjectKind: 'shop',
      subjectId: 'item-a',
    });
    expect(await consent.latestArcConsent(u, 'shop', 'item-a')).toBeDefined();
    expect(await consent.latestArcConsent(u, 'shop', 'item-b')).toBeUndefined();
    expect(
      await consent.latestArcConsent(userId(), 'shop', 'item-a'),
    ).toBeUndefined();
  });

  it('requires the ARC risk acknowledgement until it is given', async () => {
    const u = userId();
    await expect(consent.assertArcRiskAcknowledged(u)).rejects.toMatchObject({
      response: { code: 'ARC_RISK_ACK_REQUIRED' },
    });
    expect((await consent.arcRiskStatus(u)).acknowledged).toBe(false);

    const status = await consent.acknowledgeArcRisk(u);
    expect(status.acknowledged).toBe(true);
    await consent.acknowledgeArcRisk(u);
    expect(await ackModel.countDocuments()).toBe(1);
    await expect(consent.assertArcRiskAcknowledged(u)).resolves.toBeUndefined();
  });

  it('account deletion pseudonymises consents and acknowledgements without deleting them', async () => {
    const a = userId();
    const b = userId();
    for (const u of [a, b]) {
      await consent.acknowledgeArcRisk(u);
      await consent.record({
        userId: u,
        channel: 'arc',
        reference: `sess-${u}`,
        subjectKind: 'gems',
        subjectId: 'pkg-1',
      });
      await receipts.pseudonymiseUser(u);
    }
    // Two pseudonymised acknowledgements must not collide on the unique index.
    expect(await ackModel.countDocuments({ userId: null })).toBe(2);
    expect(await consentModel.countDocuments({ userId: null })).toBe(2);
    const row = await consentModel.findOne({ reference: `sess-${a}` }).lean();
    expect(row?.userPseudonym).toMatch(/^[0-9a-f]{64}$/);
    expect(row?.immediateDeliveryAcceptedAt).toBeInstanceOf(Date);
    expect((await consent.arcRiskStatus(a)).acknowledged).toBe(false);
  });
});
