import { togglePin } from "@/app/actions";
import { NoteDialog } from "@/app/note-dialog";
import { PinIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import type { Note } from "@/db/tenant-db";
import { noteColorClass } from "@/lib/note-colors";
import { cn } from "@/lib/utils";

// Rendered on the server only, so the label cannot differ between server and client.
function edited(time: number): string {
  const minutes = Math.round((Date.now() - time) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)}h ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(time);
}

export function NoteCard({ note }: { note: Note }) {
  return (
    <article
      className={cn(
        "group relative mb-4 break-inside-avoid rounded-lg border border-border transition-shadow hover:shadow-md",
        noteColorClass[note.color],
      )}
    >
      <NoteDialog note={note}>
        <DialogTrigger className="flex w-full cursor-pointer flex-col gap-2 rounded-lg p-4 pr-10 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {note.title && <span className="font-medium">{note.title}</span>}
          {note.body && <span className="line-clamp-10 text-sm wrap-break-word whitespace-pre-wrap">{note.body}</span>}
          <span className="pt-2 text-xs text-muted-foreground">
            {note.author} · edited {edited(note.updatedAt)}
          </span>
        </DialogTrigger>
      </NoteDialog>
      <form action={togglePin} className="absolute top-2 right-2">
        <input type="hidden" name="id" value={note.id} />
        <input type="hidden" name="pinned" value={String(!note.pinned)} />
        <Button
          variant="ghost"
          size="icon"
          aria-label={note.pinned ? "Unpin note" : "Pin note"}
          className={cn(
            "rounded-full",
            !note.pinned && "sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
          )}
        >
          <PinIcon filled={note.pinned} className="size-4" />
        </Button>
      </form>
    </article>
  );
}
