/**
 * Contract between the director and the BE control plane (apps/be/src/stream).
 *
 * 1. Static: the director and the BE agree on the env name, auth header,
 *    token minimum, routes and ack values (read from the BE sources, so a
 *    rename on either side fails this test).
 * 2. Behaviour: a Start queued by an admin is picked up by the real director
 *    client + control loop over HTTP, executed and acked `done`; a wrong
 *    token never picks anything up.
 */
import * as fs from 'node:fs';
import * as http from 'node:http';
import type { AddressInfo } from 'node:net';
import * as path from 'node:path';
import { loadConfig } from './config';
import { ControlLoop } from './control';
import { createControlClient } from './controlClient';
import { ErrorRing } from './errorRing';
import { settings } from './remoteFixture';

const BE_STREAM = path.resolve(__dirname, '../../be/src/stream');
const readBe = (f: string): string =>
  fs.readFileSync(path.join(BE_STREAM, f), 'utf8');
const readRepo = (f: string): string =>
  fs.readFileSync(path.resolve(__dirname, '../..', f), 'utf8');

const TOKEN = 'a'.repeat(48);

describe('BE contract: names and routes', () => {
  it('both sides read STREAM_SERVICE_TOKEN and document it', () => {
    expect(readBe('stream-service.guard.ts')).toMatch(
      /config\.get<string>\('STREAM_SERVICE_TOKEN'\)/,
    );
    expect(readRepo('be/.env.example')).toMatch(/^STREAM_SERVICE_TOKEN=/m);
    expect(readRepo('stream-director/stream.env.example')).toMatch(
      /STREAM_SERVICE_TOKEN=/,
    );
    expect(() => loadConfig({ STREAM_SERVICE_TOKEN: TOKEN }, [])).not.toThrow();
    expect(loadConfig({ STREAM_SERVICE_TOKEN: TOKEN }, []).control).toEqual(
      expect.objectContaining({ enabled: true, serviceToken: TOKEN }),
    );
  });

  it('uses the same minimum token length as the BE guard', () => {
    const min = /MIN_TOKEN_LENGTH = (\d+)/.exec(
      readBe('stream-service.guard.ts'),
    );
    expect(min?.[1]).toBe('24');
    expect(() =>
      loadConfig({ STREAM_SERVICE_TOKEN: 'x'.repeat(23) }, []),
    ).toThrow(/STREAM_SERVICE_TOKEN/);
  });

  it('sends the token as an Authorization Bearer header', () => {
    expect(readBe('stream-service.guard.ts')).toMatch(
      /headers\.authorization[\s\S]*startsWith\('Bearer '\)/,
    );
  });

  it('calls exactly the routes the BE controller exposes', () => {
    const ctrl = readBe('stream-service.controller.ts');
    expect(ctrl).toMatch(/@Controller\('stream'\)/);
    expect(ctrl).toMatch(/@Get\('config'\)/);
    expect(ctrl).toMatch(/@Get\('commands'\)/);
    expect(ctrl).toMatch(/@Post\('commands\/:id\/ack'\)/);
    expect(ctrl).toMatch(/@Post\('status'\)/);
    expect(readBe('dto/ack-command.dto.ts')).toMatch(
      /@IsIn\(\['done', 'failed'\]\)/,
    );
    expect(readBe('dto/stream-command.dto.ts')).toMatch(
      /'start',\s*'stop',\s*'skip',\s*'restart_browser'/,
    );
  });
});

interface FakeCommand {
  id: string;
  type: string;
  status: 'pending' | 'done' | 'failed';
  pickedUp: boolean;
  message?: string;
}

/** Minimal in-process BE with the same routes, auth and command semantics. */
function fakeBe(token: string) {
  const commands: FakeCommand[] = [];
  const seenAuth: string[] = [];
  const server = http.createServer((req, res) => {
    const auth = req.headers.authorization ?? '';
    seenAuth.push(auth);
    if (auth !== `Bearer ${token}`) {
      res.writeHead(401).end();
      return;
    }
    let raw = '';
    req.on('data', (c: Buffer) => (raw += c.toString()));
    req.on('end', () => {
      const url = req.url ?? '';
      const json = (status: number, body?: unknown, h = {}) => {
        res.writeHead(status, { 'content-type': 'application/json', ...h });
        res.end(body === undefined ? undefined : JSON.stringify(body));
      };
      if (req.method === 'GET' && url === '/stream/config') {
        return json(
          200,
          { version: 7, config: settings() },
          {
            etag: '"stream-v7"',
          },
        );
      }
      if (req.method === 'GET' && url === '/stream/commands') {
        const pending = commands.filter((c) => c.status === 'pending');
        pending.forEach((c) => (c.pickedUp = true));
        return json(
          200,
          pending.map((c) => ({ id: c.id, type: c.type, graceful: false })),
        );
      }
      const ack = /^\/stream\/commands\/([^/]+)\/ack$/.exec(url);
      if (req.method === 'POST' && ack) {
        const body = JSON.parse(raw) as { result: 'done' | 'failed' };
        const c = commands.find((x) => x.id === ack[1]);
        if (c && c.status === 'pending') c.status = body.result;
        return json(204);
      }
      if (req.method === 'POST' && url === '/stream/status') return json(204);
      return json(404);
    });
  });
  return { server, commands, seenAuth };
}

function loopFor(baseUrl: string, serviceToken: string) {
  const supervisor = {
    setRemote: jest.fn(),
    markFfmpegDirty: jest.fn(),
    skip: jest.fn(() => true),
    restartBrowser: jest.fn(() => Promise.resolve(true)),
    tick: jest.fn(() => Promise.resolve()),
  };
  const loop = new ControlLoop({
    config: loadConfig({ STREAM_SERVICE_TOKEN: TOKEN }, []),
    client: createControlClient({
      baseUrl,
      serviceToken,
      getToken: () => Promise.reject(new Error('no JWT in this test')),
    }),
    supervisor,
    health: {
      snapshot: () => ({
        state: 'stopped',
        currentGame: null,
        gamesPlayed: 0,
        lastRestartReason: null,
        lastRestartAt: null,
        ffmpegFps: 0,
        ffmpegFrames: 0,
        ffmpegRestarts: 0,
        dryRun: true,
        killed: false,
        uptimeSec: 1,
        updatedAt: 'x',
      }),
    },
    ring: new ErrorRing(),
    log: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
  });
  return { loop, supervisor };
}

describe('BE contract: a queued start reaches the director', () => {
  let be: ReturnType<typeof fakeBe>;
  let baseUrl: string;

  beforeEach(async () => {
    be = fakeBe(TOKEN);
    await new Promise<void>((r) => be.server.listen(0, '127.0.0.1', r));
    baseUrl = `http://127.0.0.1:${(be.server.address() as AddressInfo).port}`;
  });
  afterEach(() => new Promise<void>((r) => be.server.close(() => r())));

  it('picks up, executes and acks the start command', async () => {
    be.commands.push({
      id: 'cmd1',
      type: 'start',
      status: 'pending',
      pickedUp: false,
    });
    const { loop, supervisor } = loopFor(baseUrl, TOKEN);
    await loop.poll();

    expect(be.seenAuth.every((a) => a === `Bearer ${TOKEN}`)).toBe(true);
    expect(be.commands[0]).toMatchObject({ pickedUp: true, status: 'done' });
    expect(supervisor.setRemote).toHaveBeenCalledWith(true, false);
    expect(supervisor.tick).toHaveBeenCalled();
    expect(loop.appliedVersion).toBe(7);
  });

  it('never picks up commands with a wrong token', async () => {
    be.commands.push({
      id: 'cmd2',
      type: 'start',
      status: 'pending',
      pickedUp: false,
    });
    const { loop, supervisor } = loopFor(baseUrl, 'b'.repeat(48));
    await loop.poll();

    expect(be.commands[0]).toMatchObject({
      pickedUp: false,
      status: 'pending',
    });
    expect(supervisor.setRemote).not.toHaveBeenCalled();
    expect(loop.backendUp).toBe(false);
  });
});
