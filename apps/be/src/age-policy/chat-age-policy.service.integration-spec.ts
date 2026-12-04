import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WsException } from '@nestjs/websockets';
import { Model, Types } from 'mongoose';
import {
  getSharedMongoUri,
  closeTestDatabase,
} from '../../test/integration-helpers';
import { User, UserDocument } from '../auth/schemas/user.schema';
import {
  Friendship,
  FriendshipDocument,
} from '../friends/schemas/friendship.schema';
import { Chat } from '../chat/schemas/chat.schema';
import { AgePolicyModule } from './age-policy.module';
import { AgePolicyService } from './age-policy.service';
import { GuestAgeService } from './guest-age.service';
import { ChatAgePolicyService } from './chat-age-policy.service';
import { AgeRestrictedException, wsAgeCheck } from './age-restricted.exception';

const NOW = new Date(Date.UTC(2026, 5, 15));

describe('ChatAgePolicyService (integration)', () => {
  let moduleRef: TestingModule;
  let chatAge: ChatAgePolicyService;
  let policy: AgePolicyService;
  let guests: GuestAgeService;
  let users: Model<UserDocument>;
  let friendships: Model<FriendshipDocument>;
  let chats: Model<Chat>;
  let n = 0;

  const makeUser = async (adult: boolean | null): Promise<string> => {
    n += 1;
    const doc = await users.create({
      email: `chatage${n}@test.local`,
      passwordHash: 'x',
      username: `chatage${n}`,
      usernameNormalized: `chatage${n}`,
      countryCode: 'us',
    });
    const id = String(doc._id);
    if (adult !== null) {
      await policy.declare(id, {
        birthYear: adult ? 1990 : 2011,
        birthMonth: 1,
      });
    }
    return id;
  };

  const befriend = async (a: string, b: string) => {
    await friendships.create({
      requesterId: new Types.ObjectId(a),
      addresseeId: new Types.ObjectId(b),
      status: 'accepted',
    });
  };

  beforeAll(async () => {
    // Teen mode so a 15-year-old is a restricted minor (not locked).
    const vars: Record<string, string> = { AGE_POLICY_MODE: 'teen_mode' };
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(getSharedMongoUri(), {
          dbName: 'chat-age-policy-integration',
        }),
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        AgePolicyModule,
      ],
    })
      .overrideProvider(ConfigService)
      .useValue({ get: (k: string) => vars[k] })
      .compile();
    chatAge = moduleRef.get(ChatAgePolicyService);
    policy = moduleRef.get(AgePolicyService);
    guests = moduleRef.get(GuestAgeService);
    users = moduleRef.get(getModelToken(User.name));
    friendships = moduleRef.get(getModelToken(Friendship.name));
    chats = moduleRef.get(getModelToken(Chat.name));
    await Promise.all([
      users.deleteMany({}),
      friendships.deleteMany({}),
      chats.deleteMany({}),
    ]);
    jest.spyOn(policy, 'now').mockReturnValue(NOW);
  });

  afterAll(async () => {
    await closeTestDatabase(moduleRef);
  });

  it('adults message anyone who also chats publicly', async () => {
    const a = await makeUser(true);
    const b = await makeUser(true);
    await expect(chatAge.assertCanMessage(a, [b])).resolves.toBeUndefined();
  });

  it('adults cannot message a minor or undeclared stranger', async () => {
    const adult = await makeUser(true);
    const minor = await makeUser(false);
    const undeclared = await makeUser(null);
    await expect(
      chatAge.assertCanMessage(adult, [minor]),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
    await expect(
      chatAge.assertCanMessage(adult, [undeclared]),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
  });

  it('minors can message accepted friends only', async () => {
    const minor = await makeUser(false);
    const friend = await makeUser(true);
    const stranger = await makeUser(true);
    await befriend(friend, minor);
    await expect(
      chatAge.assertCanMessage(minor, [friend]),
    ).resolves.toBeUndefined();
    await expect(
      chatAge.assertCanMessage(friend, [minor]),
    ).resolves.toBeUndefined();
    await expect(
      chatAge.assertCanMessage(minor, [stranger]),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
  });

  it('checks existing chat members, not only payload receivers', async () => {
    const adult = await makeUser(true);
    const minor = await makeUser(false);
    await chats.create({ chatId: 'dm-age-1', users: [adult, minor] });
    await expect(
      chatAge.assertCanMessageInChat(adult, 'dm-age-1', []),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
  });

  it('public room chat: adults yes, minors and unconfirmed guests no', async () => {
    const adult = await makeUser(true);
    const minor = await makeUser(false);
    await expect(chatAge.canPostPublic(adult)).resolves.toBe(true);
    await expect(chatAge.canPostPublic(minor)).resolves.toBe(false);
    await expect(chatAge.canPostPublic('anon_9999-cccc')).resolves.toBe(false);
    await guests.confirm('anon_9999-cccc', { birthYear: 1990, birthMonth: 1 });
    await expect(chatAge.canPostPublic('anon_9999-cccc')).resolves.toBe(true);
  });

  it('wsAgeCheck turns a denial into a WsException', async () => {
    await expect(
      wsAgeCheck(
        Promise.reject(new AgeRestrictedException('chat_public', 'minor')),
      ),
    ).rejects.toBeInstanceOf(WsException);
    await expect(
      wsAgeCheck(Promise.reject(new Error('other'))),
    ).rejects.toThrow('other');
    await expect(wsAgeCheck(Promise.resolve())).resolves.toBeUndefined();
  });
});
