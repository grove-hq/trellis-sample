import { Plus, StickyNote } from "lucide-react";
import { signOut } from "@/app/actions";
import { NoteCard } from "@/app/note-card";
import { NoteDialog } from "@/app/note-dialog";
import { ThemeToggle } from "@/app/theme-toggle";
import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { dbFor } from "@/db/tenant-db";
import type { Note } from "@/db/tenant-db";
import { currentUser } from "@/lib/current-user";

function Section({ title, notes }: { title?: string; notes: Note[] }) {
  if (notes.length === 0) return null;
  return (
    <section className="mt-10">
      {title && <h2 className="mb-3 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</h2>}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const user = await currentUser();
  const notes = dbFor(user).notes();
  const pinned = notes.filter((note) => note.pinned);
  const others = notes.filter((note) => !note.pinned);

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
          <StickyNote className="size-6 text-primary" />
          <span className="text-lg font-semibold">Notes</span>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Signed in as {user.name} · {user.org}
            </span>
            <ThemeToggle />
            <form action={signOut}>
              <Button variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mx-auto max-w-xl">
          <NoteDialog>
            <DialogTrigger className="flex w-full cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 text-left text-muted-foreground shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <Plus className="size-5" />
              New note
            </DialogTrigger>
          </NoteDialog>
          <p className="mt-2 text-center text-xs text-muted-foreground">Everyone at {user.org} can see and edit these notes.</p>
        </div>

        {notes.length === 0 ? (
          <div className="mt-24 flex flex-col items-center gap-3 text-center text-muted-foreground">
            <StickyNote className="size-16" />
            <p>No notes yet. Notes you add appear here.</p>
          </div>
        ) : (
          <>
            <Section title={pinned.length > 0 ? "Pinned" : undefined} notes={pinned} />
            <Section title={pinned.length > 0 ? "Others" : undefined} notes={others} />
          </>
        )}
      </main>
    </>
  );
}
