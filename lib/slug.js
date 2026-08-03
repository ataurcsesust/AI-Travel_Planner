/**
 * Builds a kebab-case slug from destination + days, e.g.:
 *   buildSlug("Thailand", 4) -> "thailand-tour-4-days"
 */
export function buildSlug(destination, days) {
  const base = destination
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return `${base}-tour-${days}-days`;
}
