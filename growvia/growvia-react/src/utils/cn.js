/**
 * Joins truthy class names cleanly without extra dependencies.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
