import * as React from "react"
import { cn } from "cn"
import { noteColorClass, type NoteColor } from "@/lib/note-colors"

/** A radio button shown as a round swatch of a note color, named for a screen reader. */
function Swatch({ color, className, ...props }: Omit<React.ComponentProps<"input">, "type" | "value" | "color"> & { color: NoteColor }) {
  return (
    <label
      data-slot="swatch"
      title={color}
      className={cn(
        "size-7 cursor-pointer rounded-full border border-input has-checked:ring-2 has-checked:ring-ring has-focus-visible:ring-2 has-focus-visible:ring-ring",
        noteColorClass[color],
        className
      )}
    >
      <input type="radio" value={color} className="sr-only" {...props} />
      <span className="sr-only">{color}</span>
    </label>
  )
}

export { Swatch }
