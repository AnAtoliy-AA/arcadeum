/**
 * Token-based chat word filter.
 *
 * Matches whole tokens (after lowercasing and undoing common leetspeak) so
 * innocent words that merely contain a blocked substring are left alone.
 * Entries ending in "*" are prefix matches (useful for inflected languages,
 * e.g. Russian roots). The built-in list is intentionally short; admins
 * extend it at runtime via moderation settings.
 */

export const DEFAULT_BLOCKED_WORDS: readonly string[] = [
  // en
  'fuck*',
  'motherfuck*',
  'shit',
  'shitty',
  'bitch*',
  'cunt*',
  'nigger*',
  'nigga*',
  'faggot*',
  'fag',
  'whore*',
  'slut*',
  'asshole*',
  'retarded',
  // es
  'puta',
  'puto',
  'pendejo*',
  'cabron*',
  'maricon*',
  'gilipollas',
  // fr
  'putain',
  'salope*',
  'connard*',
  'connasse*',
  'encule*',
  'pute',
  // ru / by
  'хуй*',
  'хуе*',
  'хуё*',
  'пизд*',
  'ебать*',
  'ебан*',
  'еблан*',
  'бля',
  'блять',
  'блядь*',
  'сука',
  'суки',
  'мудак*',
  'пидор*',
  'пидар*',
  'гандон*',
];

export type CompiledWordList = {
  exact: Set<string>;
  prefixes: string[];
};

const LEET_MAP: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '3': 'e',
  '1': 'i',
  '!': 'i',
  '0': 'o',
  $: 's',
  '5': 's',
  '7': 't',
};

/** Lowercase, strip diacritics and undo leetspeak for comparison. */
export function normalizeToken(token: string): string {
  const lowered = token
    .toLowerCase()
    .normalize('NFD')
    // Keep Cyrillic "й"/"ё" intact: only strip combining marks from Latin.
    .replace(/([a-z])[̀-ͯ]+/g, '$1')
    .normalize('NFC');
  let out = '';
  for (const ch of lowered) out += LEET_MAP[ch] ?? ch;
  return out;
}

function normalizeEntry(entry: string): string {
  return normalizeToken(entry.trim());
}

export function compileWordList(
  blocked: readonly string[],
  allowed: readonly string[] = [],
): CompiledWordList {
  const allowedSet = new Set(allowed.map(normalizeEntry).filter(Boolean));
  const exact = new Set<string>();
  const prefixes: string[] = [];
  for (const raw of blocked) {
    const entry = normalizeEntry(raw);
    if (!entry || allowedSet.has(entry)) continue;
    if (entry.endsWith('*')) {
      const prefix = entry.slice(0, -1);
      if (prefix.length >= 2 && !allowedSet.has(prefix)) prefixes.push(prefix);
    } else {
      exact.add(entry);
    }
  }
  return { exact, prefixes };
}

// Letters (any script), digits and the leetspeak symbols form a token.
const TOKEN_RE = /[\p{L}\p{N}@$!]+/gu;

function candidatesFor(token: string): string[] {
  const leet = normalizeToken(token);
  // Trailing punctuation ("shit!") should not turn into a leet letter.
  const plain = normalizeToken(token.replace(/[@$!]+$/u, ''));
  const out = new Set<string>([leet, plain]);
  // Squeeze long repeats ("fuuuuck" -> "fuck").
  for (const c of [leet, plain]) out.add(c.replace(/(.)\1{2,}/g, '$1'));
  return [...out].filter(Boolean);
}

function isBlockedToken(token: string, list: CompiledWordList): boolean {
  return candidatesFor(token).some(
    (c) => list.exact.has(c) || list.prefixes.some((p) => c.startsWith(p)),
  );
}

export type FilterResult = {
  text: string;
  flagged: boolean;
  matches: number;
};

/** Replace each blocked token with asterisks of the same length. */
export function applyWordFilter(
  text: string,
  list: CompiledWordList,
): FilterResult {
  let matches = 0;
  const masked = text.replace(TOKEN_RE, (token) => {
    if (!isBlockedToken(token, list)) return token;
    matches += 1;
    return '*'.repeat([...token].length);
  });
  // Catch spaced-out evasion like "f u c k" or "f.u.c.k".
  const collapsed = text
    .split(/[\s._\-*]+/)
    .filter((part) => part.length === 1)
    .join('');
  if (
    matches === 0 &&
    collapsed.length >= 3 &&
    isBlockedToken(collapsed, list)
  ) {
    return { text: '*'.repeat(text.length), flagged: true, matches: 1 };
  }
  return { text: masked, flagged: matches > 0, matches };
}
