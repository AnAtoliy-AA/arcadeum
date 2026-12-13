import {
  type CanActivate,
  type ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { LegalController } from './legal.controller';
import { LegalService } from './legal.service';

type ServerHandle = Parameters<typeof request>[0];

class FakeJwtGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx
      .switchToHttp()
      .getRequest<{ headers: Record<string, string>; user?: unknown }>();
    if (req.headers.authorization !== 'Bearer ok') return false;
    req.user = { userId: 'user-1' };
    return true;
  }
}

describe('LegalController (integration)', () => {
  let app: INestApplication<App>;
  const server = (): ServerHandle => app.getHttpServer();
  let legal: { getTermsAcceptance: jest.Mock; acceptTerms: jest.Mock };

  beforeAll(async () => {
    legal = { getTermsAcceptance: jest.fn(), acceptTerms: jest.fn() };
    const moduleRef = await Test.createTestingModule({
      controllers: [LegalController],
      providers: [{ provide: LegalService, useValue: legal }],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(FakeJwtGuard)
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    legal.getTermsAcceptance.mockReset();
    legal.acceptTerms.mockReset();
  });

  it('requires authentication', async () => {
    await request(server()).get('/legal/terms-acceptance').expect(403);
    await request(server())
      .post('/legal/terms-acceptance')
      .send({ version: '2026-12-01' })
      .expect(403);
    expect(legal.acceptTerms).not.toHaveBeenCalled();
  });

  it('returns the latest acceptance for the signed-in user', async () => {
    legal.getTermsAcceptance.mockResolvedValue({
      version: '2026-12-01',
      acceptedAt: '2026-12-02T00:00:00.000Z',
    });
    const res = await request(server())
      .get('/legal/terms-acceptance')
      .set('Authorization', 'Bearer ok')
      .expect(200);
    const body = res.body as { version: string };
    expect(body.version).toBe('2026-12-01');
    expect(legal.getTermsAcceptance).toHaveBeenCalledWith('user-1');
  });

  it('records an acceptance', async () => {
    legal.acceptTerms.mockResolvedValue({
      version: '2026-12-01',
      acceptedAt: '2026-12-02T00:00:00.000Z',
    });
    await request(server())
      .post('/legal/terms-acceptance')
      .set('Authorization', 'Bearer ok')
      .send({ version: '2026-12-01', source: 'signup' })
      .expect(200);
    expect(legal.acceptTerms).toHaveBeenCalledWith('user-1', {
      version: '2026-12-01',
      source: 'signup',
    });
  });

  it.each([
    [{}],
    [{ version: '1 Dec 2026' }],
    [{ version: '2026-12-01', source: 'admin' }],
    [{ version: '2026-12-01', userId: 'someone-else' }],
  ])('rejects invalid body %j', async (body) => {
    await request(server())
      .post('/legal/terms-acceptance')
      .set('Authorization', 'Bearer ok')
      .send(body)
      .expect(400);
    expect(legal.acceptTerms).not.toHaveBeenCalled();
  });
});
