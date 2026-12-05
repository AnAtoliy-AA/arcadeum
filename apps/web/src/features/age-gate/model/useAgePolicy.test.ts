import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetAgePolicyCache, useAgePolicy } from './useAgePolicy';

const fetchAgePolicy = vi.fn();
vi.mock('../api', () => ({ fetchAgePolicy: () => fetchAgePolicy() }));

describe('useAgePolicy', () => {
  beforeEach(() => {
    resetAgePolicyCache();
    fetchAgePolicy.mockReset();
  });

  it('works without a React Query provider and returns the policy', async () => {
    fetchAgePolicy.mockResolvedValue({
      mode: 'teen_mode',
      minimumAge: 13,
      requireAtRegistration: true,
    });
    const { result } = renderHook(() => useAgePolicy());
    expect(result.current.minimumAge).toBe(18);
    await waitFor(() => expect(result.current.minimumAge).toBe(13));
  });

  it('falls back to the 18+ policy when the API fails', async () => {
    fetchAgePolicy.mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => useAgePolicy());
    await waitFor(() => expect(fetchAgePolicy).toHaveBeenCalled());
    expect(result.current).toMatchObject({
      mode: 'adults_only',
      minimumAge: 18,
    });
  });
});
