/** Grid: 1 column on phones, 2 on tablets, 3 on wide screens. */
export const FEED_GRID =
  'm-0 grid grid-cols-1 gap-3 p-0 md:grid-cols-2 xl:grid-cols-3';

/** CTA tile span so it fills the rest of the last row (by card count). */
export const CTA_SPAN: Readonly<Record<number, string>> = {
  1: 'md:col-span-1 xl:col-span-2',
  2: 'md:col-span-2 xl:col-span-1',
};
