const ZERO_WIDTH_SPACE = '​';

/**
 * Screen readers announce a live region only when its text changes, so two
 * identical messages in a row ("Slid left. Score 4" twice) would be silent the
 * second time. Alternates an invisible trailing character in that case.
 */
export function nextLiveMessage(previous: string, next: string): string {
  if (!next) return '';
  const plain = previous.endsWith(ZERO_WIDTH_SPACE)
    ? previous.slice(0, -1)
    : previous;
  if (plain !== next) return next;
  return previous.endsWith(ZERO_WIDTH_SPACE) ? next : next + ZERO_WIDTH_SPACE;
}
