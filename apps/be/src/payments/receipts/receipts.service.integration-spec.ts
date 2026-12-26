import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Model } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { MailerService } from '../../support/lib/mailer.service';
import { ReceiptsModule } from './receipts.module';
import { ReceiptsService } from './receipts.service';
import {
  PurchaseReceipt,
  type PurchaseReceiptDocument,
} from './schemas/purchase-receipt.schema';
import {
  TermsAcceptance,
  type TermsAcceptanceDocument,
} from '../../legal/schemas/terms-acceptance.schema';
import {
  closeTestDatabase,
  createTestUser,
  getSharedMongoUri,
  resetTestUsers,
} from '../../../test/integration-helpers';
import { AgeCapabilityGuard } from '../../age-policy';

describe('ReceiptsService (integration)', () => {
  let moduleRef: TestingModule;
  let receipts: ReceiptsService;
  let userModel: Model<User>;
  let receiptModel: Model<PurchaseReceiptDocument>;
  let termsModel: Model<TermsAcceptanceDocument>;
  const sendTo = jest.fn<
    Promise<{ status: string }>,
    [{ to: string; subject: string; text: string }]
  >();

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              RECEIPT_RETENTION_YEARS: '7',
              LEGAL_ENTITY_NAME: 'Test Seller Ltd',
            }),
          ],
        }),
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'receipts-integration',
        }),
        ReceiptsModule,
      ],
    })
      // AgePolicyModule is global in the app; this module-level test stubs it.
      .overrideGuard(AgeCapabilityGuard)
      .useValue({ canActivate: () => true })
      .overrideProvider(MailerService)
      .useValue({ sendTo })
      .compile();

    receipts = moduleRef.get(ReceiptsService);
    userModel = moduleRef.get<Model<User>>(getModelToken(User.name));
    receiptModel = moduleRef.get<Model<PurchaseReceiptDocument>>(
      getModelToken(PurchaseReceipt.name),
    );
    termsModel = moduleRef.get<Model<TermsAcceptanceDocument>>(
      getModelToken(TermsAcceptance.name),
    );
    await receiptModel.syncIndexes();
  }, 60_000);

  afterAll(async () => {
    await closeTestDatabase(moduleRef);
  }, 30_000);

  beforeEach(() => {
    sendTo.mockReset().mockResolvedValue({ status: 'sent' });
  });

  afterEach(async () => {
    await userModel.deleteMany({});
    await receiptModel.deleteMany({});
    await termsModel.deleteMany({});
    resetTestUsers();
  });

  const input = (userId: string, reference = 'PAYPAL-ORDER-1') => ({
    userId,
    kind: 'gems_paypal' as const,
    reference,
    lines: [{ description: 'Gem pack (550 gems)', quantity: 1 }],
    amount: 499,
    currency: 'USD' as const,
    consent: {
      withdrawalWaiverAcceptedAt: new Date('2026-11-29T10:00:00Z'),
      virtualCurrencyNoticeAcceptedAt: new Date('2026-11-29T10:00:00Z'),
      termsVersion: '2026-11',
    },
  });

  it('issues a receipt with seller snapshot, retention and an email', async () => {
    const { id } = await createTestUser(userModel);
    const view = await receipts.issue(input(id));

    expect(view).not.toBeNull();
    expect(view?.receiptNumber).toMatch(/^R-\d{8}-[0-9A-F]{8}$/);
    expect(view?.seller.name).toBe('Test Seller Ltd');
    expect(view?.seller.taxId).toBe('[PLACEHOLDER: set LEGAL_ENTITY_TAX_ID]');
    expect(view?.withdrawalWaiverAcceptedAt).toBe('2026-11-29T10:00:00.000Z');

    const row = await receiptModel.findOne({ reference: 'PAYPAL-ORDER-1' });
    const years =
      row!.retainUntil.getUTCFullYear() - row!.issuedAt.getUTCFullYear();
    expect(years).toBe(7);
    expect(row!.emailedAt).toBeInstanceOf(Date);
    expect(sendTo).toHaveBeenCalledTimes(1);
    expect(sendTo.mock.calls[0][0].text).toContain(
      'I understand that I lose my right of withdrawal once delivery starts.',
    );
  });

  it('is idempotent per reference and never emails twice', async () => {
    const { id } = await createTestUser(userModel);
    const first = await receipts.issue(input(id));
    const second = await receipts.issue(input(id));
    expect(second?.receiptNumber).toBe(first?.receiptNumber);
    expect(await receiptModel.countDocuments()).toBe(1);
    expect(sendTo).toHaveBeenCalledTimes(1);
  });

  it('lists only the caller receipts, newest first', async () => {
    const a = await createTestUser(userModel);
    const b = await createTestUser(userModel);
    await receipts.issue(input(a.id, 'REF-A1'));
    await receipts.issue(input(a.id, 'REF-A2'));
    await receipts.issue(input(b.id, 'REF-B1'));
    const list = await receipts.listForUser(a.id);
    expect(list.map((r) => r.reference)).toEqual(['REF-A2', 'REF-A1']);
  });

  it('pseudonymises on account deletion but keeps the financial record', async () => {
    const { id } = await createTestUser(userModel);
    await receipts.issue(input(id));

    await expect(receipts.pseudonymiseUser(id)).resolves.toEqual({
      pseudonymised: 1,
    });

    const row = await receiptModel
      .findOne({ reference: 'PAYPAL-ORDER-1' })
      .lean();
    expect(row?.userId).toBeNull();
    expect(row?.buyerEmail).toBeUndefined();
    expect(row?.userPseudonym).toMatch(/^[0-9a-f]{64}$/);
    expect(row?.pseudonymisedAt).toBeInstanceOf(Date);
    expect(row?.amount).toBe(499);
    expect(row?.consent?.withdrawalWaiverAcceptedAt).toBeInstanceOf(Date);
    expect(await receipts.listForUser(id)).toEqual([]);
  });

  it('ignores invalid ids when pseudonymising', async () => {
    await expect(receipts.pseudonymiseUser('not-an-id')).resolves.toEqual({
      pseudonymised: 0,
    });
  });

  it('purges only receipts past their retention date', async () => {
    const { id } = await createTestUser(userModel);
    await receipts.issue(input(id, 'OLD'));
    await receipts.issue(input(id, 'NEW'));
    await receiptModel.updateOne(
      { reference: 'OLD' },
      { $set: { retainUntil: new Date('2020-01-01') } },
    );
    await expect(receipts.purgeExpired()).resolves.toEqual({ deleted: 1 });
    expect(await receiptModel.countDocuments({ reference: 'NEW' })).toBe(1);
  });

  it('never throws into the purchase flow', async () => {
    await expect(receipts.issue(input('bad-id'))).resolves.toBeNull();
  });

  it('stores the Terms version the buyer had accepted', async () => {
    const { id } = await createTestUser(userModel);
    await termsModel.create({
      userId: id,
      version: '2026-11-30',
      source: 'signup',
      acceptedAt: new Date('2026-11-28T09:00:00Z'),
    });
    const view = await receipts.issue(input(id, 'TERMS-1'));
    expect(view?.termsAcceptedVersion).toBe('2026-11-30');
    expect(view?.termsAcceptedAt).toBe('2026-11-28T09:00:00.000Z');

    // Kept after account deletion even though terms_acceptances is not.
    await termsModel.deleteMany({ userId: id });
    await receipts.pseudonymiseUser(id);
    const row = await receiptModel.findOne({ reference: 'TERMS-1' }).lean();
    expect(row?.termsAcceptedVersion).toBe('2026-11-30');
  });

  it('leaves the Terms fields empty when none were accepted', async () => {
    const { id } = await createTestUser(userModel);
    const view = await receipts.issue(input(id, 'TERMS-2'));
    expect(view?.termsAcceptedVersion).toBeNull();
    expect(view?.termsAcceptedAt).toBeNull();
  });

  it('finds a receipt for its owner only (other users get null)', async () => {
    const a = await createTestUser(userModel);
    const b = await createTestUser(userModel);
    const view = await receipts.issue(input(a.id, 'OWN-1'));
    const number = view!.receiptNumber;
    expect((await receipts.findForUser(a.id, number))?.receiptNumber).toBe(
      number,
    );
    expect(await receipts.findForUser(b.id, number)).toBeNull();
    expect(await receipts.findForUser('not-an-id', number)).toBeNull();
  });

  it('paginates history and exposes the ARC signature and explorer link', async () => {
    const { id } = await createTestUser(userModel);
    for (let i = 1; i <= 3; i += 1) await receipts.issue(input(id, `PG-${i}`));
    await receipts.issue({
      ...input(id, 'SoLsig111'),
      kind: 'gems_arc',
      currency: 'ARC',
      amount: 1200,
    });
    const first = await receipts.listPageForUser(id, 1, 3);
    expect(first.total).toBe(4);
    expect(first.items).toHaveLength(3);
    const second = await receipts.listPageForUser(id, 2, 3);
    expect(second.items).toHaveLength(1);
    const arc = [...first.items, ...second.items].find(
      (r) => r.paymentMethod === 'arc',
    );
    expect(arc?.transactionSignature).toBe('SoLsig111');
    expect(arc?.explorerUrl).toBe('https://solscan.io/tx/SoLsig111');
    const paypal = first.items
      .concat(second.items)
      .find((r) => r.paymentMethod === 'paypal');
    expect(paypal?.explorerUrl).toBeNull();
    expect(paypal?.transactionSignature).toBeNull();
  });
});
