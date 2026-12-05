"use client";

import { cva } from "class-variance-authority";
import { cn } from "cn";
import { Pin } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { createNote, deleteNote, updateNote } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Note } from "@/db/tenant-db";
import { noteColorClass, noteColors } from "@/lib/note-colors";
import type { NoteColor } from "@/lib/note-colors";

// Lint checks a component's classes only when it can read them in this file, so the dialog lists its colors.
const surface = cva("", {
  variants: {
    color: {
      default: "bg-note-default",
      yellow: "bg-note-yellow",
      green: "bg-note-green",
      blue: "bg-note-blue",
      pink: "bg-note-pink",
    } satisfies Record<NoteColor, string>,
  },
});

/** Creates a note, or edits `note`. `children` holds the DialogTrigger. */
export function NoteDialog({ note, children }: { note?: Note; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(note?.color ?? "default");
  // The content unmounts on close, so each opening starts from the saved note.
  const openChange = (next: boolean) => {
    if (next) setColor(note?.color ?? "default");
    setOpen(next);
  };
  const run = (action: (formData: FormData) => Promise<void>) => async (formData: FormData) => {
    await action(formData);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={openChange}>
      {children}
      <DialogContent className={surface({ color })} aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{note ? "Edit note" : "New note"}</DialogTitle>
        </DialogHeader>
        <form action={run(note ? updateNote : createNote)} className="flex flex-col gap-3">
          {note && <input type="hidden" name="id" value={note.id} />}
          <Input name="title" aria-label="Title" placeholder="Title" defaultValue={note?.title} />
          <Textarea name="body" aria-label="Note" placeholder="Take a note…" defaultValue={note?.body} className="min-h-32" />
          <fieldset className="flex items-center gap-2">
            <legend className="sr-only">Color</legend>
            {noteColors.map((name) => (
              <label
                key={name}
                title={name}
                className={cn(
                  "size-7 cursor-pointer rounded-full border border-input has-checked:ring-2 has-checked:ring-ring has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  noteColorClass[name],
                )}
              >
                <input
                  type="radio"
                  name="color"
                  value={name}
                  checked={color === name}
                  onChange={() => setColor(name)}
                  className="sr-only"
                />
                <span className="sr-only">{name}</span>
              </label>
            ))}
            <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name="pinned" defaultChecked={note?.pinned} className="size-4 accent-primary" />
              <Pin className="size-4" />
              Pin
            </label>
          </fieldset>
          <DialogFooter className="pt-2">
            {note && (
              <Button type="submit" variant="ghost" formAction={run(deleteNote)} className="text-destructive sm:mr-auto">
                Delete
              </Button>
            )}
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
