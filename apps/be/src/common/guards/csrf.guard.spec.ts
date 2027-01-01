import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { CsrfGuard } from './csrf.guard';

const ctx = (req: Record<string, unknown>) =>
  ({ switchToHttp: () => ({ getRequest: () => req }) }) as ExecutionContext;

describe('CsrfGuard', () => {
  const guard = new CsrfGuard();

  it('rejects a bare POST', () => {
    expect(() =>
      guard.canActivate(ctx({ method: 'POST', path: '/x', headers: {} })),
    ).toThrow(ForbiddenException);
  });

  it('lets the PayPal webhook through (it is signature checked instead)', () => {
    expect(
      guard.canActivate(
        ctx({ method: 'POST', path: '/payments/paypal/webhook', headers: {} }),
      ),
    ).toBe(true);
  });

  it('lets the RFC 8058 one-click unsubscribe POST through with no browser headers', () => {
    expect(
      guard.canActivate(
        ctx({
          method: 'POST',
          path: '/privacy/marketing/unsubscribe/one-click',
          headers: {},
        }),
      ),
    ).toBe(true);
  });

  it('keeps CSRF on the other marketing routes (the JSON unsubscribe and consent changes)', () => {
    for (const path of [
      '/privacy/marketing/unsubscribe',
      '/privacy/marketing/unsubscribe/one-click/x',
      '/privacy/marketing',
    ]) {
      expect(() =>
        guard.canActivate(ctx({ method: 'POST', path, headers: {} })),
      ).toThrow(ForbiddenException);
    }
  });

  it('does not exempt look-alike paths', () => {
    expect(() =>
      guard.canActivate(
        ctx({
          method: 'POST',
          path: '/payments/paypal/webhook/x',
          headers: {},
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});
