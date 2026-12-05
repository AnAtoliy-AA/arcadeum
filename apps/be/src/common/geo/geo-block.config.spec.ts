import {
  DEFAULT_SANCTIONED_COUNTRIES,
  parseCountryList,
  parseRegionList,
} from './geo-block.config';

describe('geo-block config parsing', () => {
  it('falls back to the default when the env var is unset', () => {
    expect(parseCountryList(undefined, DEFAULT_SANCTIONED_COUNTRIES)).toEqual([
      'CU',
      'IR',
      'KP',
      'SY',
    ]);
  });

  it('an empty string clears the list (explicit owner choice)', () => {
    expect(parseCountryList('', DEFAULT_SANCTIONED_COUNTRIES)).toEqual([]);
  });

  it('normalises case/whitespace and drops malformed codes', () => {
    expect(parseCountryList(' ru, by ,USA,1x,de')).toEqual(['RU', 'BY', 'DE']);
  });

  it('parses ISO 3166-2 region codes', () => {
    expect(parseRegionList('ua-43, UA-40, crimea, UA14')).toEqual([
      'UA-43',
      'UA-40',
    ]);
  });
});
