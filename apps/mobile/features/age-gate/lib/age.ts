export interface BirthYearMonth {
  birthYear: number;
  birthMonth: number;
}

/** Published 18+ policy, used when /age/policy cannot be reached. */
export const DEFAULT_MINIMUM_AGE = 18;

const OLDEST_PLAUSIBLE_AGE = 120;

/** Same conservative rule as the backend: the birth month counts as
 * birthday not yet reached. */
export function computeAge(
  dob: BirthYearMonth,
  now: Date = new Date(),
): number {
  let age = now.getUTCFullYear() - dob.birthYear;
  if (now.getUTCMonth() + 1 <= dob.birthMonth) age -= 1;
  return age;
}

/** Parse the free-text year and chosen month ("" = not chosen). */
export function parseBirth(
  year: string,
  month: number | null,
  now: Date = new Date(),
): BirthYearMonth | null {
  if (!/^\d{4}$/.test(year) || month === null) return null;
  const dob = { birthYear: Number(year), birthMonth: month };
  const thisYear = now.getUTCFullYear();
  if (dob.birthYear > thisYear) return null;
  if (dob.birthYear === thisYear && month > now.getUTCMonth() + 1) return null;
  if (thisYear - dob.birthYear > OLDEST_PLAUSIBLE_AGE) return null;
  return dob;
}
