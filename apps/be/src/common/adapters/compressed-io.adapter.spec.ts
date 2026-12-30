import type { INestApplication } from '@nestjs/common';
import { AccountStatusService } from '../../auth/sessions/account-status.service';
import { CompressedIoAdapter } from './compressed-io.adapter';
import { socketRegistry } from './socket-registry';

type Mw = (
  socket: { handshake: { auth: Record<string, unknown> } },
  next: (err?: Error) => void,
) => void;

function jwtFor(sub: string): string {
  const enc = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString('base64url');
  return `${enc({ alg: 'HS256' })}.${enc({ sub })}.sig`;
}

function setup(isBlocked: (id: string) => Promise<boolean>) {
  const app = {
    get: (token: unknown) =>
      token === AccountStatusService ? { isBlocked } : { get: () => undefined },
  } as unknown as INestApplication;
  const adapter = new CompressedIoAdapter(app);
  let mw: Mw | undefined;
  const ns = {
    use: (fn: Mw) => {
      mw = fn;
    },
    on: jest.fn(),
    fetchSockets: () => Promise.resolve([]),
  };
  adapter.bindClientConnect(ns, () => undefined);
  return { ns, run: (token?: string) => runMw(mw!, token) };
}

function runMw(mw: Mw, token?: string): Promise<Error | undefined> {
  return new Promise((resolve) =>
    mw({ handshake: { auth: token ? { token } : {} } }, resolve),
  );
}

describe('CompressedIoAdapter handshake guard', () => {
  afterEach(() => socketRegistry.clear());

  it('refuses the handshake of a blocked account', async () => {
    const { run } = setup((id) => Promise.resolve(id === 'bad'));
    const err = await run(jwtFor('bad'));
    expect(err?.message).toBe('account_blocked');
  });

  it('lets healthy users and guests connect', async () => {
    const { run } = setup(() => Promise.resolve(false));
    expect(await run(jwtFor('good'))).toBeUndefined();
    expect(await run()).toBeUndefined();
  });

  it('does not lock everyone out when the status check fails', async () => {
    const { run } = setup(() => Promise.reject(new Error('db')));
    expect(await run(jwtFor('x'))).toBeUndefined();
  });

  it('registers the namespace so a ban can sweep its sockets', async () => {
    const { ns } = setup(() => Promise.resolve(false));
    const kicked = {
      data: { userId: 'bad' },
      emit: jest.fn(),
      disconnect: jest.fn(),
    };
    ns.fetchSockets = () => Promise.resolve([kicked] as never);
    expect(await socketRegistry.disconnectUser('bad')).toBe(1);
  });
});
