import { describe, it, expect } from 'vitest';
import { localBuildOverrides } from './local-build-overrides';

describe('localBuildOverrides', () => {
  it('changes nothing when the variable is unset or invalid', () => {
    expect(localBuildOverrides({})).toEqual({});
    expect(
      localBuildOverrides({ NEXT_STATIC_GENERATION_TIMEOUT: 'abc' }),
    ).toEqual({});
    expect(
      localBuildOverrides({ NEXT_STATIC_GENERATION_TIMEOUT: '0' }),
    ).toEqual({});
  });

  it('sets the static generation timeout from the variable', () => {
    expect(
      localBuildOverrides({ NEXT_STATIC_GENERATION_TIMEOUT: '600' }),
    ).toEqual({ staticPageGenerationTimeout: 600 });
  });
});
