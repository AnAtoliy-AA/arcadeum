import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Model } from 'mongoose';
import { GameHistoryRematchService } from './game-history-rematch.service';
import { GameRoom } from '../schemas/game-room.schema';

describe('GameHistoryRematchService', () => {
  let service: GameHistoryRematchService;
  let primaryModel: Partial<Model<GameRoom>>;

  beforeEach(() => {
    primaryModel = {
      findOneAndUpdate: jest.fn(),
      findById: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      updateOne: jest.fn().mockReturnValue({
        catch: jest.fn().mockResolvedValue(true),
      }),
    };
    service = new GameHistoryRematchService(
      primaryModel as unknown as Model<GameRoom>,
    );
  });

  it('creates a new rematch room and locks original room', async () => {
    const originalRoom = {
      _id: 'room-1',
      gameId: 'chess_v1',
      name: 'Match 1',
      hostId: 'user-1',
      visibility: 'public',
      maxPlayers: 2,
      participants: [
        { userId: 'user-1', joinedAt: new Date() },
        { userId: 'user-2', joinedAt: new Date() },
      ],
      gameOptions: {},
    };

    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(originalRoom),
      }),
    });

    (primaryModel.find as jest.Mock).mockReturnValue({
      select: () => ({
        lean: () => ({
          exec: jest.fn().mockResolvedValue([]),
        }),
      }),
    });

    (primaryModel.create as jest.Mock).mockResolvedValue({
      _id: { toString: () => 'room-2' },
      toObject: () => ({ _id: 'room-2' }),
    });

    (primaryModel.updateOne as jest.Mock).mockReturnValue({
      catch: jest.fn(),
    });

    const result = await service.createRematchFromHistory(
      { roomId: 'room-1', participantIds: ['user-2'] },
      'user-1',
    );

    expect(result.id).toBe('room-2');
    expect(result.invitedIds).toEqual(['user-2']);
    expect(primaryModel.updateOne).toHaveBeenCalledWith(
      { _id: 'room-1' },
      {
        $set: {
          'gameOptions.rematchRoomId': 'room-2',
          rematchPending: true,
        },
      },
    );
  });

  it('does not join an existing rematch room from a duplicate click', async () => {
    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(null),
      }),
    });

    (primaryModel.findById as jest.Mock).mockReturnValueOnce({
      lean: () => ({
        exec: jest.fn().mockResolvedValue({
          _id: 'room-1',
          gameOptions: { rematchRoomId: 'room-2' },
        }),
      }),
    });

    const mockSave = jest.fn().mockResolvedValue(true);
    const existingRematchRoom = {
      _id: { toString: () => 'room-2' },
      status: 'lobby',
      participants: [{ userId: 'user-1', joinedAt: new Date() }],
      gameOptions: { rematchInvitedIds: ['user-2'] },
      markModified: jest.fn(),
      save: mockSave,
    };

    (primaryModel.findById as jest.Mock).mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(existingRematchRoom),
    });

    const result = await service.createRematchFromHistory(
      { roomId: 'room-1', participantIds: ['user-1'] },
      'user-2',
    );

    expect(result.id).toBe('room-2');
    expect(existingRematchRoom.participants).toHaveLength(1);
    expect(mockSave).not.toHaveBeenCalled();
  });

  it('handles simultaneous clicks where only the first caller creates room and second gets existing pending room', async () => {
    const originalRoom = {
      _id: 'room-sim',
      gameId: 'chess_v1',
      name: 'Simultaneous Match',
      hostId: 'user-1',
      visibility: 'public',
      maxPlayers: 2,
      participants: [
        { userId: 'user-1', joinedAt: new Date() },
        { userId: 'user-2', joinedAt: new Date() },
      ],
      gameOptions: {},
    };

    let lockClaimed = false;
    (primaryModel.findOneAndUpdate as jest.Mock).mockImplementation(() => ({
      lean: () => ({
        exec: jest.fn().mockImplementation(() => {
          if (!lockClaimed) {
            lockClaimed = true;
            return Promise.resolve(originalRoom);
          }
          return Promise.resolve(null);
        }),
      }),
    }));

    (primaryModel.find as jest.Mock).mockReturnValue({
      select: () => ({
        lean: () => ({
          exec: jest.fn().mockResolvedValue([]),
        }),
      }),
    });

    (primaryModel.create as jest.Mock).mockResolvedValue({
      _id: { toString: () => 'room-created-1' },
      toObject: () => ({ _id: 'room-created-1' }),
    });

    (primaryModel.findById as jest.Mock).mockImplementation((id: string) => {
      if (id === 'room-sim') {
        return {
          lean: () => ({
            exec: jest.fn().mockResolvedValue({
              _id: 'room-sim',
              gameOptions: { rematchRoomId: 'room-created-1' },
            }),
          }),
        };
      }
      return {
        exec: jest.fn().mockResolvedValue({
          _id: { toString: () => 'room-created-1' },
          status: 'lobby',
          participants: [{ userId: 'user-1', joinedAt: new Date() }],
          gameOptions: { rematchInvitedIds: ['user-2'] },
        }),
      };
    });

    const [res1, res2] = await Promise.all([
      service.createRematchFromHistory(
        { roomId: 'room-sim', participantIds: ['user-2'] },
        'user-1',
      ),
      service.createRematchFromHistory(
        { roomId: 'room-sim', participantIds: ['user-1'] },
        'user-2',
      ),
    ]);

    expect(primaryModel.create).toHaveBeenCalledTimes(1);
    expect(res1.id).toBe('room-created-1');
    expect(res2.id).toBe('room-created-1');
    expect(res2.pending).toBe(true);
  });

  it('throws NotFoundException when original room does not exist', async () => {
    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(null),
      }),
    });

    (primaryModel.findById as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(null),
      }),
    });

    await expect(
      service.createRematchFromHistory(
        { roomId: 'missing-room', participantIds: [] },
        'user-1',
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws BadRequestException when user was not a participant in original room', async () => {
    const originalRoom = {
      _id: 'room-1',
      hostId: 'user-host',
      participants: [{ userId: 'user-host', joinedAt: new Date() }],
      gameOptions: {},
    };

    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(originalRoom),
      }),
    });

    await expect(
      service.createRematchFromHistory(
        { roomId: 'room-1', participantIds: [] },
        'stranger',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('preserves bots in participants and does not invite bots when rematching a bot game', async () => {
    const originalRoom = {
      _id: 'room-1',
      gameId: 'tic_tac_toe_v1',
      name: 'Quick Match',
      hostId: 'user-1',
      visibility: 'public',
      maxPlayers: 2,
      participants: [
        { userId: 'user-1', joinedAt: new Date() },
        { userId: 'bot-12345', joinedAt: new Date() },
      ],
      gameOptions: {},
    };

    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({
        exec: jest.fn().mockResolvedValue(originalRoom),
      }),
    });

    (primaryModel.find as jest.Mock).mockReturnValue({
      select: () => ({
        lean: () => ({
          exec: jest.fn().mockResolvedValue([]),
        }),
      }),
    });

    let createdRoomData: Record<string, unknown> | null = null;
    (primaryModel.create as jest.Mock).mockImplementation(
      (data: Record<string, unknown>) => {
        createdRoomData = data;
        return Promise.resolve({
          _id: { toString: () => 'room-2' },
          toObject: () => ({ _id: 'room-2' }),
        });
      },
    );

    (primaryModel.updateOne as jest.Mock).mockReturnValue({
      catch: jest.fn(),
    });

    const result = await service.createRematchFromHistory(
      { roomId: 'room-1', participantIds: ['bot-12345'] },
      'user-1',
    );

    expect(result.id).toBe('room-2');
    expect(result.invitedIds).toEqual([]);
    expect(createdRoomData).not.toBeNull();
    const createdParticipants = (
      createdRoomData as unknown as { participants: { userId: string }[] }
    ).participants;
    expect(createdParticipants).toHaveLength(2);
    expect(createdParticipants[0].userId).toBe('user-1');
    expect(createdParticipants[1].userId).toBe('bot-12345');
    const createdOptions = (
      createdRoomData as unknown as {
        gameOptions: { rematchInvitedIds: string[] };
      }
    ).gameOptions;
    expect(createdOptions.rematchInvitedIds).toEqual([]);
  });

  it('finds a rematch room that has already started instead of creating a duplicate', async () => {
    (primaryModel.findOneAndUpdate as jest.Mock).mockReturnValue({
      lean: () => ({ exec: jest.fn().mockResolvedValue(null) }),
    });
    (primaryModel.findById as jest.Mock).mockReturnValueOnce({
      lean: () => ({
        exec: jest.fn().mockResolvedValue({ _id: 'room-1', gameOptions: {} }),
      }),
    });

    const startedRematchRoom = {
      _id: { toString: () => 'room-started' },
      status: 'in_progress',
      participants: [{ userId: 'user-1', joinedAt: new Date() }],
      gameOptions: { rematchInvitedIds: ['user-2'] },
    };
    const sort = jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(startedRematchRoom),
    });
    (primaryModel.findOne as jest.Mock).mockReturnValueOnce({ sort });

    const result = await service.createRematchFromHistory(
      { roomId: 'room-1', participantIds: ['user-1'] },
      'user-2',
    );

    expect(result.id).toBe('room-started');
    expect(primaryModel.create).not.toHaveBeenCalled();

    // Rooms are 'lobby' | 'in_progress' | 'completed'; there is no 'active'.
    const calls = (primaryModel.findOne as jest.Mock).mock.calls as Array<
      [{ status: { $in: string[] } }]
    >;
    expect(calls[0][0].status.$in).toEqual(['lobby', 'in_progress']);
  });
});
