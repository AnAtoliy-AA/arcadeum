import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClansGateway } from './clans.gateway';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { WsException } from '@nestjs/websockets';
import { ClanMember } from './schemas/clan-member.schema';
import type { Socket, Server } from 'socket.io';

describe('ClansGateway', () => {
  let gateway: ClansGateway;

  const mockJwtService = {
    verifyAsync: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const clanMembers = { exists: jest.fn() };
  const CLAN_ID = new Types.ObjectId().toHexString();
  const USER_ID = new Types.ObjectId().toHexString();
  const clientFor = (userId?: string) =>
    ({
      data: userId ? { userId } : {},
      join: jest.fn().mockResolvedValue(undefined),
    }) as unknown as Socket;

  beforeEach(async () => {
    clanMembers.exists.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClansGateway,
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: getModelToken(ClanMember.name), useValue: clanMembers },
      ],
    }).compile();

    gateway = module.get<ClansGateway>(ClansGateway);
  });

  describe('handleJoinRoom and handleLeaveRoom', () => {
    it('joins the clan room for a member of that clan', async () => {
      clanMembers.exists.mockResolvedValue({ _id: 'm1' });
      const mockClient = clientFor(USER_ID);

      await gateway.handleJoinRoom(mockClient, { clanId: CLAN_ID });
      expect(mockClient.join).toHaveBeenCalledWith(`clan:${CLAN_ID}`);
    });

    it('refuses a user who is not a member of the clan', async () => {
      clanMembers.exists.mockResolvedValue(null);
      const mockClient = clientFor(USER_ID);

      await expect(
        gateway.handleJoinRoom(mockClient, { clanId: CLAN_ID }),
      ).rejects.toBeInstanceOf(WsException);
      expect(mockClient.join).not.toHaveBeenCalled();
    });

    it('refuses an unauthenticated socket and malformed ids without a query', async () => {
      for (const [client, clanId] of [
        [clientFor(), CLAN_ID],
        [clientFor(USER_ID), 'clan_123'],
        [clientFor(USER_ID), { $ne: null } as unknown as string],
      ] as const) {
        await expect(
          gateway.handleJoinRoom(client, { clanId }),
        ).rejects.toBeInstanceOf(WsException);
        expect(client.join).not.toHaveBeenCalled();
      }
      expect(clanMembers.exists).not.toHaveBeenCalled();
    });

    it('leaves clan room upon clans.leave-room message', async () => {
      const mockClient = {
        leave: jest.fn().mockResolvedValue(undefined),
      } as unknown as Socket;

      await gateway.handleLeaveRoom(mockClient, { clanId: 'clan_123' });
      expect(mockClient.leave).toHaveBeenCalledWith('clan:clan_123');
    });

    it('ignores empty clanId for join and leave', async () => {
      const mockClient = {
        join: jest.fn(),
        leave: jest.fn(),
      } as unknown as Socket;

      await gateway.handleJoinRoom(mockClient, { clanId: '' });
      await gateway.handleLeaveRoom(mockClient, { clanId: '' });

      expect(mockClient.join).not.toHaveBeenCalled();
      expect(mockClient.leave).not.toHaveBeenCalled();
    });
  });

  describe('emitClanWarUpdated', () => {
    it('emits clan:war-updated to both participating clan rooms', () => {
      const mockEmitA = jest.fn();
      const mockEmitB = jest.fn();
      const mockServer = {
        to: jest.fn().mockImplementation((room: string) => {
          if (room === 'clan:clan_a') return { emit: mockEmitA };
          if (room === 'clan:clan_b') return { emit: mockEmitB };
          return { emit: jest.fn() };
        }),
      } as unknown as Server;

      (gateway as unknown as { server: Server }).server = mockServer;

      const warPayload = { id: 'war_1', status: 'active' };
      gateway.emitClanWarUpdated('clan_a', 'clan_b', warPayload);

      expect(mockServer.to).toHaveBeenCalledWith('clan:clan_a');
      expect(mockServer.to).toHaveBeenCalledWith('clan:clan_b');
      expect(mockEmitA).toHaveBeenCalledWith('clan:war-updated', warPayload);
      expect(mockEmitB).toHaveBeenCalledWith('clan:war-updated', warPayload);
    });
  });
});
