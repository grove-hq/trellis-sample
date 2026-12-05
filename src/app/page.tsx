import { addNote, deleteNote, signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { dbFor } from "@/db/tenant-db";
import { currentUser } from "@/lib/current-user";

export default async function Home() {
  const user = await currentUser();
  const notes = dbFor(user).notes();
  return (
    <main>
      <h1>Trellis sample</h1>
      <p className="text-muted">
        Signed in as {user.name} ({user.org}).
      </p>
      <h2>{user.org} notes</h2>
      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            {note.text} ({note.author}){" "}
            <form action={deleteNote} className="inline">
              <Button name="id" value={note.id}>
                Delete
              </Button>
            </form>
          </li>
        ))}
      </ul>
      <form action={addNote}>
        <input name="text" placeholder="New note" required className="rounded-sm border border-border px-2" />
        <Button>Add</Button>
      </form>
      <form action={signOut}>
        <Button>Sign out</Button>
      </form>
    </main>
  );
}
