"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { createNote, deleteNote, updateNote } from "@/app/actions";
import { PinIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, useDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Note } from "@/db/tenant-db";
import { noteColorClass, noteColors } from "@/lib/note-colors";
import { cn } from "@/lib/utils";

/** Creates a note, or edits `note`. `children` holds the DialogTrigger. */
export function NoteDialog({ note, children }: { note?: Note; children: ReactNode }) {
  return (
    <Dialog>
      {children}
      <DialogContent aria-label={note ? "Edit note" : "New note"}>
        <NoteForm note={note} />
      </DialogContent>
    </Dialog>
  );
}

function NoteForm({ note }: { note?: Note }) {
  const { setOpen } = useDialog();
  const [color, setColor] = useState(note?.color ?? "default");
  const run = (action: (formData: FormData) => Promise<void>) => async (formData: FormData) => {
    await action(formData);
    setOpen(false);
  };

  return (
    <form action={run(note ? updateNote : createNote)} className={cn("flex flex-col gap-3 p-5", noteColorClass[color])}>
      {note && <input type="hidden" name="id" value={note.id} />}
      <Input name="title" aria-label="Title" placeholder="Title" defaultValue={note?.title} />
      <Textarea name="body" aria-label="Note" placeholder="Take a note…" defaultValue={note?.body} />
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
          <PinIcon className="size-4" />
          Pin
        </label>
      </fieldset>
      <div className="flex items-center gap-2 pt-2">
        {note && (
          <Button type="submit" variant="destructive" formAction={run(deleteNote)}>
            Delete
          </Button>
        )}
        <DialogClose variant="ghost" className="ml-auto">
          Cancel
        </DialogClose>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
