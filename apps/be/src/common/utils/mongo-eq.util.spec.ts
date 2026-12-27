import { eqString } from './mongo-eq.util';

describe('eqString', () => {
  it('wraps a string in an $eq condition', () => {
    expect(eqString<'open' | 'closed'>('open')).toEqual({ $eq: 'open' });
  });

  it('turns an operator object into a harmless string', () => {
    const attack = { $ne: 'open' };
    const condition = eqString<'open' | 'closed'>(attack);
    expect(typeof condition.$eq).toBe('string');
    expect(condition).toEqual({ $eq: '[object Object]' });
  });

  it('turns an array into a string, never into an $in style match', () => {
    expect(typeof eqString(['open', 'closed']).$eq).toBe('string');
  });

  it('keeps unknown values as strings so they match nothing', () => {
    expect(eqString<'open' | 'closed'>('nonsense')).toEqual({
      $eq: 'nonsense',
    });
  });
});
