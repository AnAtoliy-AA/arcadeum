/**
 * Equality condition for a string-literal field in a mongoose filter.
 *
 * `$eq` plus `String()` keeps operator objects out of the query (NoSQL
 * injection). The type parameter tells mongoose 9's strict filter types which
 * literals the field holds; a value outside them simply matches nothing,
 * exactly as it did before the stricter typing.
 */
export function eqString<T extends string>(value: unknown): { $eq: T } {
  return { $eq: String(value) as T };
}
