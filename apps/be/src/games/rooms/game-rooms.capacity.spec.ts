import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { Model } from 'mongoose';
import { GameRoomsService } from './game-rooms.service';
import type { GameRoomsMapper } from './game-rooms.mapper';
import type { GameRoomsRematchService } from './game-rooms.rematch.service';
import type { GameRoomsChatService } from './game-rooms.chat.service';
import type { GameEngineRegistry } from '../engines/registry/game-engine.registry';
import type { GameRoom } from '../schemas/game-room.schema';
import type { CreateGameRoomDto } from '../dtos/create-game-room.dto';

const ROOM_ID = '507f1f77bcf86cd799439011';

interface FakeRoom {
  hostId: string;
  gameId: string;
  status: 'lobby' | 'in_progress' | 'completed';
  maxPlayers?: number;
  startedWith?: number;
  participants: Array<{ userId: string }>;
  updatedAt?: Date;
  save: jest.Mock;
}

describe('GameRoomsService capacity rules', () => {
  let service: GameRoomsService;
  let room: FakeRoom;
  let model: { findById: jest.Mock; create: jest.Mock };

  beforeEach(() => {
    room = {
      hostId: 'host',
      gameId: 'chess_v1',
      status: 'lobby',
      maxPlayers: 4,
      participants: [{ userId: 'host' }, { userId: 'p2' }],
      save: jest.fn().mockResolvedValue(undefined),
    };
    model = {
      findOne: jest.fn().mockReturnValue({
        lean: () => ({ exec: () => Promise.resolve(null) }),
      }),
      findById: jest.fn().mockReturnValue({
        exec: jest.fn().mockImplementation(() => Promise.resolve(room)),
      }),
      create: jest.fn().mockImplementation((doc: Record<string, unknown>) => ({
        _id: ROOM_ID,
        ...doc,
        toObject: () => doc,
      })),
    };
    service = new GameRoomsService(
      model as unknown as Model<GameRoom>,
      {
        prepareRoomSummary: jest.fn().mockResolvedValue({ id: ROOM_ID }),
      } as unknown as GameRoomsMapper,
      {} as unknown as GameRoomsRematchService,
      {} as unknown as GameRoomsChatService,
      {
        getMetadata: jest
          .fn()
          .mockReturnValue({ category: 'x', minPlayers: 2, maxPlayers: 6 }),
      } as unknown as GameEngineRegistry,
    );
  });

  describe('updateRoomCapacity', () => {
    it('lets the host resize a lobby inside the game limits', async () => {
      await service.updateRoomCapacity(ROOM_ID, 'host', 5);
      expect(room.maxPlayers).toBe(5);
      expect(room.save).toHaveBeenCalled();
    });

    it('lets an admin resize a lobby they do not host', async () => {
      await service.updateRoomCapacity(ROOM_ID, 'admin-user', 3, true);
      expect(room.maxPlayers).toBe(3);
    });

    it('rejects non-host non-admin users', async () => {
      await expect(
        service.updateRoomCapacity(ROOM_ID, 'p2', 5),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it.each(['in_progress', 'completed'] as const)(
      'rejects changes once the room is %s, even for admins',
      async (status) => {
        room.status = status;
        await expect(
          service.updateRoomCapacity(ROOM_ID, 'host', 5, true),
        ).rejects.toBeInstanceOf(BadRequestException);
        expect(room.maxPlayers).toBe(4);
        expect(room.save).not.toHaveBeenCalled();
      },
    );

    it('rejects capacity above the game maximum', async () => {
      await expect(
        service.updateRoomCapacity(ROOM_ID, 'host', 7),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects capacity below the game minimum', async () => {
      await expect(
        service.updateRoomCapacity(ROOM_ID, 'host', 1),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects capacity below the current roster', async () => {
      room.participants.push({ userId: 'p3' }, { userId: 'p4' });
      await expect(
        service.updateRoomCapacity(ROOM_ID, 'host', 3),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('createRoom', () => {
    const base: CreateGameRoomDto = {
      gameId: 'chess_v1',
      name: 'r',
      visibility: 'public',
    };

    it('rejects a capacity above the game maximum', async () => {
      await expect(
        service.createRoom('host', { ...base, maxPlayers: 7 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(model.create).not.toHaveBeenCalled();
    });

    it('accepts a capacity inside the limits', async () => {
      await service.createRoom('host', { ...base, maxPlayers: 4 });
      expect(model.create).toHaveBeenCalledWith(
        expect.objectContaining({ maxPlayers: 4 }),
      );
    });
  });

  describe('updateRoomStatus startedWith', () => {
    it('records the roster size on first start and never overwrites it', async () => {
      await service.updateRoomStatus(ROOM_ID, 'in_progress', 3);
      expect(room.startedWith).toBe(3);
      await service.updateRoomStatus(ROOM_ID, 'in_progress', 5);
      await service.updateRoomStatus(ROOM_ID, 'completed');
      expect(room.startedWith).toBe(3);
      expect(room.maxPlayers).toBe(4);
    });

    it('falls back to the participant count', async () => {
      await service.updateRoomStatus(ROOM_ID, 'in_progress');
      expect(room.startedWith).toBe(2);
    });
  });
});
