import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import type { ServerOptions } from 'socket.io';
import type { INestApplication } from '@nestjs/common';
import { AccountStatusService } from '../../auth/sessions/account-status.service';
import {
  socketRegistry,
  unverifiedSubject,
  type SessionNamespace,
} from './socket-registry';

const COMPRESSION_THRESHOLD_BYTES = 1024;

export class CompressedIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter> | null = null;

  constructor(private readonly nestApp: INestApplication) {
    super(nestApp);
    const app = nestApp;
    const config = app.get(ConfigService);
    const redisUrl = config.get<string>('REDIS_URL');
    if (redisUrl) {
      const pubClient = new Redis(redisUrl);
      const subClient = pubClient.duplicate();
      const bePort = config.get<string>('BE_PORT');
      const isDefaultProdPort = !bePort || bePort === '4000';
      const defaultKeySuffix =
        config.get<string>('NODE_ENV') === 'production' && isDefaultProdPort
          ? 'prod'
          : bePort || 'default';
      const key =
        config.get<string>('SOCKET_IO_REDIS_KEY') ||
        `socket.io:${defaultKeySuffix}`;
      this.adapterConstructor = createAdapter(pubClient, subClient, { key });
    }
  }

  createIOServer(port: number, options?: ServerOptions): unknown {
    const serverOptions = {
      ...options,
      perMessageDeflate: {
        threshold: COMPRESSION_THRESHOLD_BYTES,
        zlibDeflateOptions: { level: 6 },
        zlibInflateOptions: { chunkSize: 10 * 1024 },
        clientNoContextTakeover: true,
        serverNoContextTakeover: true,
      },
    };

    if (this.adapterConstructor) {
      Object.assign(serverOptions, { adapter: this.adapterConstructor });
    }

    return super.createIOServer(port, serverOptions) as unknown;
  }

  /**
   * Every gateway namespace goes through here once. Register it so bans can
   * sweep its sockets, and refuse handshakes of blocked accounts.
   */
  override bindClientConnect(
    server: unknown,
    callback: Parameters<IoAdapter['bindClientConnect']>[1],
  ): void {
    const ns = server as SessionNamespace & {
      use?: (fn: (socket: BlockedGateSocket, next: NextFn) => void) => void;
    };
    socketRegistry.register(ns);
    ns.use?.((socket, next) => {
      const userId = unverifiedSubject(socket.handshake?.auth?.token);
      const status = userId ? this.accountStatus() : null;
      if (!userId || !status) return next();
      status
        .isBlocked(userId)
        .then((blocked) =>
          next(blocked ? new Error('account_blocked') : undefined),
        )
        .catch(() => next());
    });
    super.bindClientConnect(server, callback);
  }

  private accountStatus(): AccountStatusService | null {
    try {
      return this.nestApp.get(AccountStatusService, { strict: false });
    } catch {
      return null;
    }
  }
}

type NextFn = (err?: Error) => void;
interface BlockedGateSocket {
  handshake?: { auth?: Record<string, unknown> };
}
