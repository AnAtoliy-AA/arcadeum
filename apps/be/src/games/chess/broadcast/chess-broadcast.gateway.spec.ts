import type { Socket } from 'socket.io';
import { ChessBroadcastGateway } from './chess-broadcast.gateway';
import type { ChessBroadcastService } from './chess-broadcast.service';

describe('ChessBroadcastGateway (unauthenticated namespace)', () => {
  const service = {
    hasBroadcast: jest.fn(),
    getBroadcast: jest.fn(),
    incrementViewerCount: jest.fn(),
    decrementViewerCount: jest.fn(),
    addCommentary: jest.fn(),
  };
  const emit = jest.fn();
  const build = () => {
    const gateway = new ChessBroadcastGateway(
      service as unknown as ChessBroadcastService,
    );
    gateway.server = { to: jest.fn().mockReturnValue({ emit }) } as never;
    return gateway;
  };
  const client = () =>
    ({ join: jest.fn(), leave: jest.fn() }) as unknown as Socket;

  beforeEach(() => jest.clearAllMocks());

  it('exposes no client-callable commentary or game-state relay', () => {
    const gateway = build() as unknown as Record<string, unknown>;
    expect(gateway.handleAddCommentary).toBeUndefined();
    expect(gateway.handleGameUpdate).toBeUndefined();
  });

  it('joins a known broadcast and reports the viewer count', () => {
    service.hasBroadcast.mockReturnValue(true);
    service.getBroadcast.mockReturnValue({ viewerCount: 3 });
    const c = client();
    build().handleJoinBroadcast(c, { broadcastId: 'b1' });
    expect(c.join).toHaveBeenCalledWith('broadcast-b1');
    expect(emit).toHaveBeenCalledWith('viewer-count', { count: 3 });
  });

  it('ignores unknown ids and non-string ids without throwing or joining', () => {
    service.hasBroadcast.mockReturnValue(false);
    const c = client();
    const gateway = build();
    expect(() =>
      gateway.handleJoinBroadcast(c, { broadcastId: 'nope' }),
    ).not.toThrow();
    expect(() =>
      gateway.handleJoinBroadcast(c, {
        broadcastId: { $ne: null } as unknown as string,
      }),
    ).not.toThrow();
    expect(c.join).not.toHaveBeenCalled();
    expect(service.incrementViewerCount).not.toHaveBeenCalled();
  });
});
