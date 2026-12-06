import { GamesService } from './games.service';

/**
 * Leaving, kicking and closing a room mid-game must route the departure
 * through GameSessionsService.departPlayer (which runs post-match) in the
 * right order relative to the room mutation.
 */
describe('GamesService departures', () => {
  const calls: string[] = [];
  const activeSession = {
    id: 'sess-1',
    roomId: 'room-1',
    status: 'active',
    updatedAt: 't0',
  };

  let rooms: {
    leaveRoom: jest.Mock;
    deleteRoom: jest.Mock;
    getRoomRaw: jest.Mock;
  };
  let sessions: { findSessionByRoom: jest.Mock; departPlayer: jest.Mock };
  let archive: {
    archiveSessionToAtlas: jest.Mock;
    deleteSessionFromOci: jest.Mock;
  };
  let service: GamesService;

  beforeEach(() => {
    calls.length = 0;
    rooms = {
      leaveRoom: jest.fn(() => {
        calls.push('room.leave');
        return Promise.resolve({ room: null, deleted: false, kicked: false });
      }),
      deleteRoom: jest.fn(() => {
        calls.push('room.delete');
        return Promise.resolve({ roomId: 'room-1', deleted: true });
      }),
      getRoomRaw: jest.fn().mockResolvedValue({ hostId: 'host' }),
    };
    sessions = {
      findSessionByRoom: jest.fn().mockResolvedValue(activeSession),
      departPlayer: jest.fn((_id: string, userId: string) => {
        calls.push(`depart:${userId}`);
        return Promise.resolve({ ...activeSession, status: 'completed' });
      }),
    };
    archive = {
      archiveSessionToAtlas: jest.fn().mockResolvedValue(undefined),
      deleteSessionFromOci: jest.fn().mockResolvedValue(undefined),
    };
    const realtime = {
      emitPlayerLeft: jest.fn(),
      emitRoomDeleted: jest.fn(),
    };
    const leaderboard = { syncInMatch: jest.fn().mockResolvedValue(undefined) };
    const none = {} as never;
    service = new GamesService(
      rooms as never,
      none,
      sessions as never,
      archive as never,
      none,
      realtime as never,
      none,
      none,
      none,
      none,
      none,
      leaderboard as never,
      none,
    );
  });

  it('concludes the leaver (forfeit allowed) before leaving the room', async () => {
    await service.leaveRoom({ roomId: 'room-1' }, 'alice');
    expect(calls).toEqual(['depart:alice', 'room.leave']);
    expect(sessions.departPlayer).toHaveBeenCalledWith('sess-1', 'alice', {
      allowForfeit: true,
    });
  });

  it('also concludes when the leaver was the last participant', async () => {
    rooms.leaveRoom.mockResolvedValue({
      room: null,
      deleted: true,
      kicked: false,
    });
    await service.leaveRoom({ roomId: 'room-1' }, 'alice');
    expect(sessions.departPlayer).toHaveBeenCalled();
  });

  it('validates a kick first and never forfeits for the target', async () => {
    await service.leaveRoom({ roomId: 'room-1', kickedBy: 'host' }, 'bob');
    expect(calls).toEqual(['room.leave', 'depart:bob']);
    expect(sessions.departPlayer).toHaveBeenCalledWith('sess-1', 'bob', {
      allowForfeit: false,
    });
  });

  it('a rejected kick leaves the session untouched', async () => {
    rooms.leaveRoom.mockRejectedValue(new Error('Only the host can kick'));
    await expect(
      service.leaveRoom({ roomId: 'room-1', kickedBy: 'mallory' }, 'bob'),
    ).rejects.toThrow();
    expect(sessions.departPlayer).not.toHaveBeenCalled();
  });

  it('skips sessions that are not active', async () => {
    sessions.findSessionByRoom.mockResolvedValue({
      ...activeSession,
      status: 'completed',
    });
    await service.leaveRoom({ roomId: 'room-1' }, 'alice');
    expect(sessions.departPlayer).not.toHaveBeenCalled();
  });

  it('archives a session the departure changed but did not end', async () => {
    sessions.departPlayer.mockResolvedValue({
      ...activeSession,
      updatedAt: 't1',
    });
    await service.leaveRoom({ roomId: 'room-1' }, 'alice');
    expect(archive.archiveSessionToAtlas).toHaveBeenCalled();
    expect(archive.deleteSessionFromOci).toHaveBeenCalledWith('sess-1');
  });

  it('does not archive when the departure changed nothing', async () => {
    sessions.departPlayer.mockResolvedValue(activeSession);
    await service.leaveRoom({ roomId: 'room-1' }, 'carol');
    expect(archive.deleteSessionFromOci).not.toHaveBeenCalled();
  });

  it('host closing the room mid-game counts as the host leaving', async () => {
    await service.deleteRoom({ roomId: 'room-1' }, 'host');
    expect(calls).toEqual(['depart:host', 'room.delete']);
  });

  it('a non-host delete attempt never touches the session', async () => {
    rooms.deleteRoom.mockRejectedValue(new Error('Only the host'));
    await expect(
      service.deleteRoom({ roomId: 'room-1' }, 'bob'),
    ).rejects.toThrow();
    expect(sessions.departPlayer).not.toHaveBeenCalled();
  });
});
