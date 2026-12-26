/**
 * The first word of a name, for a greeting or a short label, or null when
 * there's no usable name: blank (some Google accounts have none), or an email
 * address.
 */
export function firstName(name: string | null | undefined) {
  const first = name?.trim().split(/\s+/)[0];
  return first && !first.includes("@") ? first : null;
}
