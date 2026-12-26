import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import {
  closeTestDatabase,
  getSharedMongoUri,
} from '../../../test/integration-helpers';
import { OCI_CONNECTION } from '../../common/providers/mongo-connections.provider';
import { AccountErasureService } from './account-erasure.service';
import { DELETED_USER_LABEL } from './erasure-plan';

jest.setTimeout(30_000);

/**
 * Erasure of copies the generic plan cannot reach: chess club ownership,
 * clan war names, hosted room names, event MVP, and the OCI database that
 * holds live game data next to the default (Atlas) one.
 */
describe('AccountErasureService shared records (integration)', () => {
  let moduleRef: TestingModule;
  let service: AccountErasureService;
  let main: Connection;
  let oci: Connection;

  const doc = <T extends object>(conn: Connection, col: string, value: T) =>
    conn.collection(col).insertOne({ ...value });

  async function user(username: string, displayName = username) {
    const _id = new Types.ObjectId();
    await main.collection('users').insertOne({
      _id,
      email: `${username}@example.com`,
      username,
      usernameNormalized: username.toLowerCase(),
      displayName,
      passwordHash: 'x',
    });
    return _id;
  }

  beforeAll(async () => {
    const uri = getSharedMongoUri();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri, { dbName: 'erasure-shared-main' }),
        MongooseModule.forRoot(uri, {
          dbName: 'erasure-shared-oci',
          connectionName: OCI_CONNECTION,
        }),
      ],
      providers: [AccountErasureService],
    }).compile();
    service = moduleRef.get(AccountErasureService);
    main = moduleRef.get<Connection>(getConnectionToken());
    oci = moduleRef.get<Connection>(getConnectionToken(OCI_CONNECTION));
  });

  afterAll(async () => {
    await oci.close();
    await closeTestDatabase(moduleRef);
  });

  describe('chess clubs', () => {
    const club = (over: Record<string, unknown>) =>
      doc(oci, 'chess_clubs', {
        name: 'Club',
        visibility: 'public',
        ...over,
      });
    const read = (name: string) =>
      oci.collection('chess_clubs').findOne({ name });

    it('hands the club to the longest-standing admin when the owner leaves', async () => {
      const owner = await user('club_owner_a');
      const o = owner.toHexString();
      await club({
        name: 'with-admin',
        ownerId: o,
        memberIds: [o, 'm1', 'm2', 'm3'],
        adminIds: [o, 'm2'],
        memberCount: 4,
      });
      await service.eraseUser(o);
      const after = await read('with-admin');
      expect(after?.ownerId).toBe('m2');
      expect(after?.memberIds).toEqual(['m1', 'm2', 'm3']);
      expect(after?.adminIds).toEqual(['m2']);
      expect(after?.memberCount).toBe(3);
    });

    it('promotes the longest-standing member when there is no other admin', async () => {
      const owner = await user('club_owner_b');
      const o = owner.toHexString();
      await club({
        name: 'no-admin',
        ownerId: o,
        memberIds: [o, 'first', 'second'],
        adminIds: [o],
        memberCount: 3,
      });
      await service.eraseUser(o);
      const after = await read('no-admin');
      expect(after?.ownerId).toBe('first');
      expect(after?.adminIds).toEqual(['first']);
    });

    it('deletes a club the owner leaves empty', async () => {
      const owner = await user('club_owner_c');
      const o = owner.toHexString();
      await club({
        name: 'solo',
        ownerId: o,
        memberIds: [o],
        adminIds: [o],
        memberCount: 1,
      });
      await service.eraseUser(o);
      expect(await read('solo')).toBeNull();
    });

    it('only removes a plain member and keeps the owner', async () => {
      const member = await user('club_member');
      const m = member.toHexString();
      await club({
        name: 'plain',
        ownerId: 'boss',
        memberIds: ['boss', m, 'x'],
        adminIds: ['boss', m],
        memberCount: 3,
      });
      await service.eraseUser(m);
      const after = await read('plain');
      expect(after?.ownerId).toBe('boss');
      expect(after?.memberIds).toEqual(['boss', 'x']);
      expect(after?.adminIds).toEqual(['boss']);
      expect(after?.memberCount).toBe(2);
    });
  });

  it('anonymises the name in clan war logs on either side', async () => {
    const id = await user('WarHero', 'War Hero');
    const other = await user('WarFoe');
    await doc(main, 'clanwars', {
      tag: 'war-1',
      matchLogs: [
        { id: '1', playerName: 'War Hero', opponentName: 'WarFoe' },
        { id: '2', playerName: 'WarFoe', opponentName: 'WarHero' },
        { id: '3', playerName: 'Somebody', opponentName: 'Else' },
      ],
    });
    await service.eraseUser(id.toHexString());
    const war = await main.collection('clanwars').findOne({ tag: 'war-1' });
    expect(war?.matchLogs).toEqual([
      { id: '1', playerName: DELETED_USER_LABEL, opponentName: 'WarFoe' },
      { id: '2', playerName: 'WarFoe', opponentName: DELETED_USER_LABEL },
      { id: '3', playerName: 'Somebody', opponentName: 'Else' },
    ]);
    expect(other).toBeDefined();
  });

  it('rewrites hosted room names and scrubs replays on the OCI database too', async () => {
    const id = await user('RoomHost');
    const h = id.toHexString();
    await doc(oci, 'gamerooms', {
      name: "RoomHost's game #4",
      hostId: h,
      chatLogs: [
        { id: 'c', senderId: h, senderName: 'RoomHost', message: 'hi' },
      ],
    });
    await doc(oci, 'gamerooms', {
      name: "RoomHost's game #5",
      hostId: 'someone-else',
      chatLogs: [],
    });
    await doc(oci, 'gamereplays', {
      tag: 'rep',
      players: [{ id: h, displayName: 'RoomHost' }],
    });
    await service.eraseUser(h);

    const mine = await oci.collection('gamerooms').findOne({ hostId: h });
    expect(mine?.name).toBe(`${DELETED_USER_LABEL}'s game #4`);
    expect(
      (mine?.chatLogs as Array<{ senderName: string; message: string }>)[0]
        .senderName,
    ).toBe(DELETED_USER_LABEL);
    expect(
      (mine?.chatLogs as Array<{ senderName: string; message: string }>)[0]
        .message,
    ).toBe('');
    const theirs = await oci
      .collection('gamerooms')
      .findOne({ hostId: 'someone-else' });
    expect(theirs?.name).toBe("RoomHost's game #5");
    const replay = await oci.collection('gamereplays').findOne({ tag: 'rep' });
    expect(
      (replay?.players as Array<{ displayName: string }>)[0].displayName,
    ).toBe(DELETED_USER_LABEL);
  });

  it('clears the event MVP name but keeps the event', async () => {
    const id = await user('MvpGuy');
    await doc(main, 'game_night_events', {
      tag: 'evt',
      mvpUserId: id,
      mvpDisplayName: 'MvpGuy',
      participants: [],
    });
    await service.eraseUser(id.toHexString());
    const evt = await main
      .collection('game_night_events')
      .findOne({ tag: 'evt' });
    expect(evt?.mvpDisplayName).toBeNull();
  });

  it('is idempotent: a retry after a partial run changes nothing more', async () => {
    const id = await user('RetryUser');
    const first = await service.eraseUser(id.toHexString());
    const second = await service.eraseUser(id.toHexString());
    expect(first['User:anonymize']).toBe(1);
    expect(second['ChessClub:ownerTransferOrLeave']).toBe(0);
  });
});
