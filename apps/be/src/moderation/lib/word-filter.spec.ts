import {
  DEFAULT_BLOCKED_WORDS,
  applyWordFilter,
  compileWordList,
  normalizeToken,
} from './word-filter';

describe('word-filter', () => {
  const list = compileWordList(DEFAULT_BLOCKED_WORDS);

  it('masks blocked words with asterisks of the same length', () => {
    const r = applyWordFilter('you are a bitch, ok', list);
    expect(r).toEqual({
      text: 'you are a *****, ok',
      flagged: true,
      matches: 1,
    });
  });

  it('leaves clean text untouched', () => {
    const r = applyWordFilter('good game, well played!', list);
    expect(r.flagged).toBe(false);
    expect(r.text).toBe('good game, well played!');
  });

  it('does not flag innocent words that contain a blocked substring', () => {
    expect(applyWordFilter('Scunthorpe classic assessment', list).flagged).toBe(
      false,
    );
    // French "retard" means "delay" and must not be filtered.
    expect(applyWordFilter('désolé pour le retard', list).flagged).toBe(false);
  });

  it('catches leetspeak, repeats, punctuation and case', () => {
    expect(applyWordFilter('FUUUUCK', list).flagged).toBe(true);
    expect(applyWordFilter('sh1t!', list).flagged).toBe(true);
    expect(applyWordFilter('$hit', list).flagged).toBe(true);
  });

  it('catches spaced-out evasion', () => {
    const r = applyWordFilter('f u c k', list);
    expect(r.flagged).toBe(true);
    expect(r.text).not.toContain('f u c k');
  });

  it('supports prefix entries for inflected languages', () => {
    expect(applyWordFilter('ты пиздец', list).flagged).toBe(true);
    expect(applyWordFilter('привет хорошая игра', list).flagged).toBe(false);
    expect(applyWordFilter('cabrón', list).flagged).toBe(true);
  });

  it('honours admin allow-list and extra words', () => {
    const custom = compileWordList(
      [...DEFAULT_BLOCKED_WORDS, 'noob'],
      ['shit'],
    );
    expect(applyWordFilter('noob', custom).flagged).toBe(true);
    expect(applyWordFilter('shit', custom).flagged).toBe(false);
  });

  it('normalizes diacritics without breaking Cyrillic letters', () => {
    expect(normalizeToken('Éncúlé')).toBe('encule');
    expect(normalizeToken('ЁЖ')).toBe('ёж');
  });
});
