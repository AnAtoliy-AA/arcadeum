import type { ConfigService } from '@nestjs/config';
import { PaypalGateway } from './paypal.gateway';
import { paypalHttp } from '../../common/utils/paypal-http.util';

jest.mock('../../common/utils/paypal-http.util', () => ({
  paypalHttp: { post: jest.fn(), get: jest.fn() },
}));

const env: Record<string, string> = {
  PAYPAL_API_BASE_URL: 'https://api-m.sandbox.paypal.com',
  PAYPAL_CLIENT_ID: 'id',
  PAYPAL_CLIENT_SECRET: 'secret',
  PAYPAL_WEBHOOK_ID: 'WH-ID',
};
const headers = {
  'paypal-auth-algo': 'SHA256withRSA',
  'paypal-cert-url': 'https://api.paypal.com/cert.pem',
  'paypal-transmission-id': 't1',
  'paypal-transmission-sig': 'sig',
  'paypal-transmission-time': '2026-12-01T00:00:00Z',
};

function gw(overrides: Record<string, string | undefined> = {}) {
  const cfg = { get: (k: string) => ({ ...env, ...overrides })[k] };
  return new PaypalGateway(cfg as unknown as ConfigService);
}

describe('PaypalGateway.verifyWebhookSignature', () => {
  const post = paypalHttp.post as jest.Mock;
  beforeEach(() => {
    post.mockReset();
    post.mockImplementation((url: string) =>
      url.endsWith('/oauth2/token')
        ? Promise.resolve({ data: { access_token: 'tok', expires_in: 3600 } })
        : Promise.resolve({ data: { verification_status: 'SUCCESS' } }),
    );
  });

  it('is true only when PayPal answers SUCCESS', async () => {
    await expect(
      gw().verifyWebhookSignature(headers, { id: 'e' }),
    ).resolves.toBe(true);
    const call = (post.mock.calls as unknown[][]).find((c) =>
      String(c[0]).includes('verify-webhook'),
    );
    const body = call?.[1];
    expect(body).toMatchObject({ webhook_id: 'WH-ID', transmission_id: 't1' });
  });

  it('is false on FAILURE, on missing headers and when no webhook id is configured', async () => {
    post.mockImplementation((url: string) =>
      url.endsWith('/oauth2/token')
        ? Promise.resolve({ data: { access_token: 'tok', expires_in: 3600 } })
        : Promise.resolve({ data: { verification_status: 'FAILURE' } }),
    );
    await expect(gw().verifyWebhookSignature(headers, {})).resolves.toBe(false);
    await expect(gw().verifyWebhookSignature({}, {})).resolves.toBe(false);
    await expect(
      gw({ PAYPAL_WEBHOOK_ID: undefined }).verifyWebhookSignature(headers, {}),
    ).resolves.toBe(false);
  });

  it('is false when PayPal cannot be reached', async () => {
    post.mockRejectedValue(new Error('network'));
    await expect(gw().verifyWebhookSignature(headers, {})).resolves.toBe(false);
  });
});
