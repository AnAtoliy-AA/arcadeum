// process.env is read directly on purpose (CLAUDE.md, Backend exemptions): Bootstrap code: most reads happen before the Nest container exists.
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import type { Request, Response, NextFunction } from 'express';
import { initTracing, shutdownTracing } from './common/tracing/opentelemetry';
import { AppModule } from './app.module';
import { ArcadeumLogger } from './common/logger/arcadeum-logger.service';
import { getAllowedOrigins } from './common/utils/cors.util';
import { IpBlockGuard, IpBlockService } from './common/guards/ip-block.guard';
import { CsrfGuard } from './common/guards/csrf.guard';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { CompressedIoAdapter } from './common/adapters/compressed-io.adapter';
import { validateEnv } from './common/config/env-validator';
import {
  initErrorReporting,
  installProcessErrorHandlers,
} from './common/error-reporting/error-reporting';

/**
 * Maximum request body size: 1 MB. Prevents abuse via oversized payloads.
 * Game state submissions should never exceed this.
 */
const MAX_REQUEST_BODY_BYTES = 1 * 1024 * 1024;

/**
 * Middleware that rejects requests with body sizes exceeding the limit.
 */
function bodySizeLimit(req: Request, res: Response, next: NextFunction): void {
  const contentLength = Number.parseInt(
    req.headers['content-length'] ?? '0',
    10,
  );
  if (contentLength > MAX_REQUEST_BODY_BYTES) {
    res.status(413).json({
      statusCode: 413,
      message: 'Request body too large',
      error: 'Payload Too Large',
    });
    return;
  }
  next();
}

async function bootstrap() {
  initTracing();

  if (
    process.env.E2E === 'true' &&
    process.env.NODE_ENV === 'production' &&
    !process.env.CI
  ) {
    throw new Error(
      'E2E mode must not be enabled in production. Set E2E=false or remove it.',
    );
  }

  // Validate environment variables at startup (skip in E2E/test mode)
  if (process.env.E2E !== 'true' && process.env.NODE_ENV !== 'test') {
    validateEnv();
  }

  const logger = new ArcadeumLogger();
  logger.setLogLevels(['error', 'warn', 'log']);
  const app = await NestFactory.create(AppModule, { logger });
  app.useWebSocketAdapter(new CompressedIoAdapter(app));

  // Optional error reporting: off unless SENTRY_DSN is set (see docs).
  const config = app.get(ConfigService);
  initErrorReporting({
    dsn: config.get<string>('SENTRY_DSN'),
    environment:
      config.get<string>('SENTRY_ENVIRONMENT') ??
      config.get<string>('NODE_ENV'),
    release: config.get<string>('SENTRY_RELEASE'),
  });
  installProcessErrorHandlers();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          frameSrc: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: [],
        },
      },
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(bodySizeLimit);

  // Trust proxy: required for correct client IP resolution behind reverse proxies (nginx, Cloudflare).
  // Without this, req.ip always returns 127.0.0.1, breaking per-IP rate limiting.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  app.useGlobalInterceptors(new RequestIdInterceptor());

  const ipBlockService = app.get(IpBlockService);
  app.useGlobalGuards(new IpBlockGuard(ipBlockService), new CsrfGuard());

  app.enableCors({
    origin: getAllowedOrigins(),
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'x-anonymous-id',
      'x-anonymous-signature',
      'x-requested-with',
      'x-request-id',
    ],
  });

  // Health check endpoint for load balancers and monitoring
  const httpAdapter = app.getHttpAdapter();

  httpAdapter.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Prometheus metrics endpoint (proxied from OTel exporter on port 9464)
  if (process.env.METRICS_ENABLED === 'true') {
    httpAdapter.get('/metrics', async (_req: Request, res: Response) => {
      try {
        const response = await fetch('http://127.0.0.1:9464/metrics');
        const body = await response.text();
        res.setHeader(
          'Content-Type',
          response.headers.get('content-type') ?? 'text/plain',
        );
        res.send(body);
      } catch {
        res.status(503).json({ error: 'Metrics not available' });
      }
    });
  }

  const port = process.env.PORT ?? process.env.BE_PORT ?? 4000;
  await app.listen(port, '0.0.0.0');
  logger.log(`[Backend] Listening on port ${port}`);

  if (process.send) {
    process.send('ready');
  }

  const shutdown = async (signal: string) => {
    logger.log(`\n[Backend] ${signal} received: shutting down gracefully`);
    await app.close();
    await shutdownTracing();
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

void bootstrap();
