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
