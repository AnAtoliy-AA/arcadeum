import {
  SESSION_REVOKED_EVENT,
  SocketNamespaceRegistry,
  socketUserId,
  unverifiedSubject,
  type SessionSocket,
} from './socket-registry';

function jwtFor(sub: string): string {
  const enc = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString('base64url');
  return `${enc({ alg: 'HS256' })}.${enc({ sub })}.sig`;
}

function fakeSocket(opts: { userId?: string; token?: string }) {
  return {
    data: opts.userId ? { userId: opts.userId } : {},
    handshake: { auth: opts.token ? { token: opts.token } : {} },
    emit: jest.fn(),
    disconnect: jest.fn(),
  } satisfies SessionSocket;
}

describe('socket registry', () => {
  it('reads the subject of a token and ignores garbage', () => {
    expect(unverifiedSubject(jwtFor('u1'))).toBe('u1');
    expect(unverifiedSubject('nope')).toBeNull();
    expect(unverifiedSubject(undefined)).toBeNull();
    expect(unverifiedSubject('a.%%%.c')).toBeNull();
  });

  it('prefers gateway auth data over the handshake token', () => {
    expect(socketUserId(fakeSocket({ userId: 'a', token: jwtFor('b') }))).toBe(
      'a',
    );
    expect(socketUserId(fakeSocket({ token: jwtFor('b') }))).toBe('b');
    expect(socketUserId(fakeSocket({}))).toBeNull();
  });

  it('disconnects only the banned user across every namespace', async () => {
    const registry = new SocketNamespaceRegistry();
    const banned1 = fakeSocket({ userId: 'bad' });
    const banned2 = fakeSocket({ token: jwtFor('bad') });
    const other = fakeSocket({ userId: 'good' });
    registry.register({
      fetchSockets: () => Promise.resolve([banned1, other]),
    });
    registry.register({ fetchSockets: () => Promise.resolve([banned2]) });

    const closed = await registry.disconnectUser('bad');

    expect(closed).toBe(2);
    expect(banned1.disconnect).toHaveBeenCalledWith(true);
    expect(banned2.disconnect).toHaveBeenCalledWith(true);
    expect(banned1.emit).toHaveBeenCalledWith(SESSION_REVOKED_EVENT, {
      reason: 'account_blocked',
    });
    expect(other.disconnect).not.toHaveBeenCalled();
  });

  it('keeps sweeping when one namespace fails', async () => {
    const registry = new SocketNamespaceRegistry();
    const target = fakeSocket({ userId: 'bad' });
    registry.register({
      fetchSockets: () => Promise.reject(new Error('adapter timeout')),
    });
    registry.register({ fetchSockets: () => Promise.resolve([target]) });
    expect(await registry.disconnectUser('bad')).toBe(1);
  });
});
