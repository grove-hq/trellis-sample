// Joins class names. It does not resolve conflicts, so a component takes only
// classes its own base leaves unset.
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
