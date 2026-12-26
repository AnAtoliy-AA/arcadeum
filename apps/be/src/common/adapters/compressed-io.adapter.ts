import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import type { ServerOptions } from 'socket.io';
import type { INestApplication } from '@nestjs/common';

const COMPRESSION_THRESHOLD_BYTES = 1024;

export class CompressedIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter> | null = null;

  constructor(app: INestApplication) {
    super(app);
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
}
