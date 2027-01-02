import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import {
  apiClient,
  getOrCreateAnonymousId,
  getAnonymousId,
} from './api-client';

// The guest session bootstrap has its own tests (guest-session.test.ts); here
// it must not consume the fetch mocks queued by these specs.
vi.mock('./guest-session', () => ({
  ensureGuestSession: vi.fn().mockResolvedValue(null),
  getAnonymousSignature: vi.fn(() => null),
}));

// Mock global fetch
global.fetch = vi.fn();

describe('apiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('performs basic GET request successfully', async () => {
    const mockData = { id: 1, name: 'Test' };
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockData,
    });

    const data = await apiClient.get('/test');

    expect(data).toEqual(mockData);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/test'),
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('performs POST request with data', async () => {
    const payload = { title: 'New Post' };
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ ...payload, id: 101 }),
    });

    const data = await apiClient.post('/create', payload);

    expect(data).toMatchObject(payload);
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    );
  });

  it('includes Authorization header if token is provided', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await apiClient.get('/secure', { token: 'secret-token' });

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer secret-token',
        }),
      }),
    );
  });

  it('handles 204 No Content', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error('No content');
      },
    });

    const data = await apiClient.get('/nocontent');
    expect(data).toEqual({});
  });

  it('handles JSON parse error for 200 responses', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error('Parse error');
      },
    });

    const data = await apiClient.get('/badjson');
    expect(data).toEqual({});
  });

  it('includes custom headers', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await apiClient.get('/test', { headers: { 'X-Custom': 'Value' } });
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Custom': 'Value',
        }),
      }),
    );
  });

  it('parses error message from JSON body', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Specific server error' }),
    });

    try {
      await apiClient.get('/error');
    } catch (e: unknown) {
      const err = e as { message: string; status: number; data: unknown };
      expect(err.message).toBe('Specific server error');
      expect(err.status).toBe(400);
      expect(err.data).toEqual({ message: 'Specific server error' });
    }
  });

  it('uses default error message if JSON body has no message property', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ code: 'INTERNAL_ERROR' }),
    });

    try {
      await apiClient.get('/error');
    } catch (e: unknown) {
      const err = e as { message: string; data: unknown };
      expect(err.message).toBe('An error occurred while fetching data.');
      expect(err.data).toEqual({ code: 'INTERNAL_ERROR' });
    }
  });

  it('handles non-JSON error responses', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('Not JSON');
      },
    });

    try {
      await apiClient.get('/error');
    } catch (e: unknown) {
      const err = e as { message: string; status: number };
      expect(err.message).toBe('An error occurred while fetching data.');
      expect(err.status).toBe(502);
    }
  });

  it('uses the generous CLIENT_TIMEOUT as default for browser fetches (ARC-594)', async () => {
    const setTimeoutSpy = vi.spyOn(global, 'setTimeout');
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await apiClient.get('/default-timeout');

    const longTimeouts = setTimeoutSpy.mock.calls
      .map((call) => call[1])
      .filter((ms): ms is number => typeof ms === 'number' && ms >= 1000);
    // 30_000 is CLIENT_TIMEOUT; 5_000 (prod SSR) and 15_000 (dev SSR) would be
    // wrong defaults for browser-initiated requests.
    expect(longTimeouts).toContain(30_000);
    expect(longTimeouts).not.toContain(5_000);

    setTimeoutSpy.mockRestore();
  });

  it('respects a caller-provided timeout override', async () => {
    const setTimeoutSpy = vi.spyOn(global, 'setTimeout');
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await apiClient.get('/explicit-timeout', { timeout: 1234 });

    const timeoutValues = setTimeoutSpy.mock.calls.map((call) => call[1]);
    expect(timeoutValues).toContain(1234);

    setTimeoutSpy.mockRestore();
  });

  it('supports all HTTP methods', async () => {
    (fetch as Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });

    await apiClient.put('/update', { foo: 'bar' });
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ method: 'PUT' }),
    );

    await apiClient.patch('/update', { foo: 'bar' });
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ foo: 'bar' }),
      }),
    );

    await apiClient.delete('/remove');
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  describe('anonymous ID validation', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('generates a format-valid anonymous ID when none is stored', async () => {
      const id = await getOrCreateAnonymousId();
      expect(id).toMatch(/^anon_[0-9a-f-]{4,64}$/);
      expect(localStorage.getItem('arcadeum_anon_id')).toBe(id);
      expect(getAnonymousId()).toBe(id);
    });

    it('regenerates a format-valid ID when localStorage contains a malformed value', async () => {
      localStorage.setItem('arcadeum_anon_id', 'corrupted_invalid_id');
      expect(getAnonymousId()).toBeNull();

      const newId = await getOrCreateAnonymousId();
      expect(newId).toMatch(/^anon_[0-9a-f-]{4,64}$/);
      expect(newId).not.toBe('corrupted_invalid_id');
      expect(localStorage.getItem('arcadeum_anon_id')).toBe(newId);
      expect(getAnonymousId()).toBe(newId);
    });

    it('preserves an existing valid anonymous ID', async () => {
      const validId = 'anon_1234567890abcdef';
      localStorage.setItem('arcadeum_anon_id', validId);

      const id = await getOrCreateAnonymousId();
      expect(id).toBe(validId);
      expect(getAnonymousId()).toBe(validId);
    });
  });
});
