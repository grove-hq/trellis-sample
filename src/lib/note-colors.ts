export const noteColors = ["default", "yellow", "green", "blue", "pink"] as const;
export type NoteColor = (typeof noteColors)[number];

/** The stored name, checked. Throws on anything outside the palette. */
export function noteColor(value: string): NoteColor {
  const color = noteColors.find((name) => name === value);
  if (!color) throw new Error(`Unknown note color: ${value}`);
  return color;
}

// Static class names: Tailwind can see them, and a stored value never becomes a class.
export const noteColorClass: Record<NoteColor, string> = {
  default: "bg-note-default",
  yellow: "bg-note-yellow",
  green: "bg-note-green",
  blue: "bg-note-blue",
  pink: "bg-note-pink",
};
