import { Test, TestingModule } from '@nestjs/testing';
import {
  MongooseModule,
  getConnectionToken,
  getModelToken,
} from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import {
  closeTestDatabase,
  getSharedMongoUri,
} from '../../test/integration-helpers';
import { User, UserSchema } from '../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenSchema,
} from '../auth/schemas/refresh-token.schema';
import { EconomySettingsService } from '../economy/economy-settings.service';
import { MailerService } from '../support/lib/mailer.service';
import {
  AccountDeletionRequest,
  AccountDeletionRequestSchema,
} from './schemas/account-deletion-request.schema';
import { AccountErasureService } from './erasure/account-erasure.service';
import { AccountDeletionService } from './account-deletion.service';
import { ReceiptsService } from '../payments/receipts';
import { AgePolicyService } from '../age-policy';
import { LegalService } from '../legal/legal.service';
import {
  Friendship,
  FriendshipSchema,
} from '../friends/schemas/friendship.schema';
import { Message, MessageSchema } from '../chat/schemas/message.schema';
import { Chat, ChatSchema } from '../chat/schemas/chat.schema';
import {
  PushSubscription,
  PushSubscriptionSchema,
} from '../notifications/schemas/push-subscription.schema';
import {
  ActivityFeedItem,
  ActivityFeedItemSchema,
} from '../games/activity-feed/activity-feed.schema';
import {
  GameReplay,
  GameReplaySchema,
} from '../games/schemas/game-replay.schema';
import { Clan, ClanSchema } from '../clans/schemas/clan.schema';
import {
  ClanMember,
  ClanMemberSchema,
} from '../clans/schemas/clan-member.schema';

const settings: Record<string, number> = {
  account_deletion_grace_days: 14,
  account_deletion_reauth_window_minutes: 15,
};

// The first erasure registers ~45 models and builds their indexes.
jest.setTimeout(30_000);

describe('AccountDeletionService (integration)', () => {
  let moduleRef: TestingModule;
  let service: AccountDeletionService;
  let connection: Connection;
  let userModel: Model<User>;
  let requestModel: Model<AccountDeletionRequest>;
  let refreshModel: Model<RefreshToken>;
  const mailer = { sendTo: jest.fn().mockResolvedValue({ status: 'sent' }) };
  const receipts = {
    pseudonymiseUser: jest.fn().mockResolvedValue({ pseudonymised: 2 }),
  };
  const agePolicy = { deleteForUser: jest.fn().mockResolvedValue(undefined) };
  const legal = { deleteForUser: jest.fn().mockResolvedValue(3) };

  const model = <T>(name: string, schema: never): Model<T> =>
    (connection.models[name] as Model<T> | undefined) ??
    connection.model<T>(name, schema);

  async function createUser(username: string, password = 'secret-pass') {
    return userModel.create({
      email: `${username}@example.com`,
      passwordHash: await bcrypt.hash(password, 4),
      username,
      usernameNormalized: username.toLowerCase(),
      blockedUsers: [],
    });
  }

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'privacy-account-deletion-integration',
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
        { provide: ReceiptsService, useValue: receipts },
        { provide: AgePolicyService, useValue: agePolicy },
        { provide: LegalService, useValue: legal },
      ],
    }).compile();

    service = moduleRef.get(AccountDeletionService);
    connection = moduleRef.get<Connection>(getConnectionToken());
    userModel = moduleRef.get(getModelToken(User.name));
    requestModel = moduleRef.get(getModelToken(AccountDeletionRequest.name));
    refreshModel = moduleRef.get(getModelToken(RefreshToken.name));
    await requestModel.syncIndexes();
    // Warm-up: the first erasure registers every plan model and builds its
    // indexes, which can take tens of seconds on a loaded machine. Doing it
    // here keeps that one-off cost out of the individual tests' timeouts.
    await moduleRef
      .get(AccountErasureService)
      .eraseUser(new Types.ObjectId().toHexString());
    jest.clearAllMocks();
  }, 180_000);

  afterAll(async () => {
    await connection.dropDatabase();
    await closeTestDatabase(moduleRef);
  });

  beforeEach(async () => {
    settings.account_deletion_grace_days = 14;
    const names = Object.keys(connection.collections);
    await Promise.all(
      names.map((n) => connection.collections[n].deleteMany({})),
    );
    mailer.sendTo.mockClear();
  });

  it('schedules deletion after the grace period and allows cancel', async () => {
    const user = await createUser('alice');
    const status = await service.request(String(user._id), {
      confirmation: 'ALICE',
      password: 'secret-pass',
    });
    expect(status.status).toBe('pending');
    const days =
      (new Date(status.scheduledFor!).getTime() -
        new Date(status.requestedAt!).getTime()) /
      86_400_000;
    expect(Math.round(days)).toBe(14);
    expect(mailer.sendTo).toHaveBeenCalledTimes(1);

    // Not due yet: the cron leaves it alone.
    expect(await service.processDue()).toEqual({ processed: 0, failed: 0 });

    const cancelled = await service.cancel(String(user._id));
    expect(cancelled.status).toBe('none');
    const fresh = await userModel.findById(user._id).lean();
    expect(fresh?.deletedAt ?? null).toBeNull();
  });

  it('rejects a wrong confirmation, a wrong password and a duplicate', async () => {
    const user = await createUser('bob');
    const id = String(user._id);
    await expect(
      service.request(id, { confirmation: 'not-bob', password: 'secret-pass' }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.request(id, { confirmation: 'bob', password: 'wrong' }),
    ).rejects.toMatchObject({ status: 403 });
    await service.request(id, { confirmation: 'bob', password: 'secret-pass' });
    await expect(
      service.request(id, { confirmation: 'bob', password: 'secret-pass' }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('requires a fresh sign-in when no password is given', async () => {
    const user = await createUser('carol');
    const id = String(user._id);
    await expect(
      service.request(id, { confirmation: 'carol' }),
    ).rejects.toMatchObject({ response: { code: 'REAUTH_REQUIRED' } });

    await refreshModel.create({
      userId: user._id,
      tokenHash: 'h1',
      expiresAt: new Date(Date.now() + 86_400_000),
      rotationParentId: 'root',
    });
    const status = await service.request(id, { confirmation: 'carol' });
    expect(status.status).toBe('pending');
  });

  it('erases personal data, anonymises shared records and keeps the tombstone', async () => {
    settings.account_deletion_grace_days = 0;
    const user = await createUser('dave');
    const friend = await createUser('erin');
    const id = String(user._id);
    const oid = user._id;

    const friendships = model<Friendship>(
      Friendship.name,
      FriendshipSchema as never,
    );
    const messages = model<Message>(Message.name, MessageSchema as never);
    const chats = model<Chat>(Chat.name, ChatSchema as never);
    const pushes = model<PushSubscription>(
      PushSubscription.name,
      PushSubscriptionSchema as never,
    );
    const feed = model<ActivityFeedItem>(
      ActivityFeedItem.name,
      ActivityFeedItemSchema as never,
    );
    const replays = model<GameReplay>(
      GameReplay.name,
      GameReplaySchema as never,
    );
    const clans = model<Clan>(Clan.name, ClanSchema as never);
    const members = model<ClanMember>(
      ClanMember.name,
      ClanMemberSchema as never,
    );

    await friendships.collection.insertMany([
      { requesterId: oid, addresseeId: friend._id, status: 'accepted' },
    ]);
    await messages.collection.insertMany([
      {
        chatId: 'c1',
        senderId: id,
        senderUsername: 'dave',
        receiverIds: [String(friend._id)],
        content: 'hi',
        timestamp: new Date(),
      },
      {
        chatId: 'c1',
        senderId: String(friend._id),
        senderUsername: 'erin',
        receiverIds: [id],
        content: 'hello',
        timestamp: new Date(),
      },
    ]);
    await chats.collection.insertMany([
      { chatId: 'c1', users: [id, String(friend._id)] },
      { chatId: 'c2', users: [id] },
    ]);
    await pushes.collection.insertOne({ userId: oid, endpoint: 'https://x' });
    await feed.collection.insertOne({ userId: id, displayName: 'dave' });
    await replays.collection.insertOne({
      replayId: 'r1',
      playerIds: [id, String(friend._id)],
      players: [
        { id, displayName: 'dave' },
        { id: String(friend._id), displayName: 'erin' },
      ],
    });
    const clanId = new Types.ObjectId();
    await clans.collection.insertOne({
      _id: clanId,
      name: 'Clan',
      tag: 'CL',
      leaderId: oid,
      memberUserIds: [oid, friend._id],
      memberCount: 2,
    });
    await members.collection.insertMany([
      { clanId, userId: oid, role: 'leader', createdAt: new Date(1) },
      { clanId, userId: friend._id, role: 'member', createdAt: new Date(2) },
    ]);

    const status = await service.request(id, {
      confirmation: 'dave',
      password: 'secret-pass',
    });
    expect(status.status).toBe('none');

    const tombstone = await userModel.findById(oid).lean();
    expect(tombstone?.deletedAt).toBeInstanceOf(Date);
    expect(tombstone?.email).toBe(`deleted-${id}@deleted.invalid`);
    expect(tombstone?.username).toBe(`deleted_${id}`);
    expect(await bcrypt.compare('secret-pass', tombstone!.passwordHash)).toBe(
      false,
    );

    expect(await friendships.countDocuments()).toBe(0);
    expect(await messages.countDocuments({ senderId: id })).toBe(0);
    expect(await messages.countDocuments()).toBe(1);
    expect(await chats.countDocuments({ chatId: 'c2' })).toBe(0);
    const c1 = await chats.findOne({ chatId: 'c1' }).lean();
    expect(c1?.users).toEqual([String(friend._id)]);
    expect(await pushes.countDocuments()).toBe(0);
    expect(await feed.countDocuments()).toBe(0);

    const replay = await replays.findOne({ replayId: 'r1' }).lean();
    expect(replay?.players).toEqual([
      { id, displayName: 'Deleted user' },
      { id: String(friend._id), displayName: 'erin' },
    ]);

    const clan = await clans.findById(clanId).lean();
    expect(String(clan?.leaderId)).toBe(String(friend._id));
    expect(clan?.memberCount).toBe(1);
    expect(await members.countDocuments({ userId: oid })).toBe(0);

    const req = await requestModel.findOne({ userId: oid }).lean();
    expect(req?.status).toBe('completed');
    expect(req?.summary?.['Friendship:delete']).toBe(1);
    // Other lanes: receipts pseudonymised (kept), age data deleted.
    expect(receipts.pseudonymiseUser).toHaveBeenCalledWith(id);
    expect(agePolicy.deleteForUser).toHaveBeenCalledWith(id);
    expect(legal.deleteForUser).toHaveBeenCalledWith(id);
    expect(req?.summary?.['TermsAcceptance:delete']).toBe(3);
    expect(req?.summary?.['PurchaseReceipt:pseudonymise']).toBe(2);

    // Friend is untouched.
    const erin = await userModel.findById(friend._id).lean();
    expect(erin?.deletedAt ?? null).toBeNull();
  });

  it('processes due requests from the cron and lets admins list them', async () => {
    const user = await createUser('frank');
    await service.request(String(user._id), {
      confirmation: 'frank',
      password: 'secret-pass',
    });
    await requestModel.updateOne(
      { userId: user._id },
      { $set: { scheduledFor: new Date(Date.now() - 1000) } },
    );
    expect(await service.processDue()).toEqual({ processed: 1, failed: 0 });
    const list = await service.adminList({ status: 'completed' });
    expect(list.total).toBe(1);
    expect(list.items[0].username).toBe(`deleted_${String(user._id)}`);
  });

  it('lets an admin erase a user immediately but protects admins', async () => {
    const user = await createUser('gina');
    const item = await service.adminRequestForUser(String(user._id), true);
    expect(item.status).toBe('completed');
    expect(item.source).toBe('admin');

    const admin = await createUser('root');
    await userModel.updateOne({ _id: admin._id }, { role: 'admin' });
    await expect(
      service.adminRequestForUser(String(admin._id), true),
    ).rejects.toMatchObject({ status: 403 });
  });
});
