import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const reportClientError = vi.fn();
const setAllowed = vi.fn();
let configured = true;
const storeState = {
  ready: true,
  record: null as { choices: { analytics: boolean } } | null,
  regime: 'opt_in',
  gpc: false,
  init: vi.fn(),
};

vi.mock('./client', () => ({
  isClientErrorReportingConfigured: () => configured,
  reportClientError: (...args: unknown[]) => reportClientError(...args),
  setClientErrorReportingAllowed: (v: boolean) => setAllowed(v),
}));
vi.mock('@/features/consent/model/consentStore', () => ({
  useConsentStore: (selector: (s: typeof storeState) => unknown) =>
    selector(storeState),
}));
vi.mock('@/features/consent/model/consent', () => ({
  isAllowed: (ctx: { record: { choices: { analytics: boolean } } | null }) =>
    ctx.record?.choices.analytics === true,
}));

import { ErrorReporterClient } from './ErrorReporterClient';

describe('ErrorReporterClient', () => {
  beforeEach(() => {
    configured = true;
    storeState.ready = true;
    storeState.record = null;
    reportClientError.mockClear();
    setAllowed.mockClear();
  });
  // jsdom reports dispatched ErrorEvents as uncaught unless prevented.
  const swallow = (event: ErrorEvent) => event.preventDefault();
  beforeEach(() => window.addEventListener('error', swallow));
  afterEach(() => {
    window.removeEventListener('error', swallow);
    vi.clearAllMocks();
  });

  it('does nothing when no DSN is configured', () => {
    configured = false;
    render(<ErrorReporterClient />);
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('x') }));
    expect(reportClientError).not.toHaveBeenCalled();
    expect(setAllowed).not.toHaveBeenCalled();
  });

  it('does not listen without analytics consent', () => {
    render(<ErrorReporterClient />);
    expect(setAllowed).toHaveBeenLastCalledWith(false);
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('x') }));
    expect(reportClientError).not.toHaveBeenCalled();
  });

  it('forwards uncaught errors once analytics is allowed, and stops on unmount', () => {
    storeState.record = { choices: { analytics: true } };
    const { unmount } = render(<ErrorReporterClient />);
    expect(setAllowed).toHaveBeenLastCalledWith(true);
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('boom') }));
    expect(reportClientError).toHaveBeenCalledTimes(1);
    unmount();
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('late') }));
    expect(reportClientError).toHaveBeenCalledTimes(1);
  });
});
