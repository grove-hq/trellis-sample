// The only way to the database. The connection is opened here and never leaves
// this file: callers get `dbFor(user)`, whose every query carries that user's
// organisation. The import fence in eslint.config.mjs refuses `node:sqlite`
// anywhere else, so no other file can open a connection of its own.

import { DatabaseSync } from "node:sqlite";
import * as seed from "@/db/seed";
import { noteColor } from "@/lib/note-colors";
import type { NoteColor } from "@/lib/note-colors";

export type User = {
  readonly id: string;
  readonly name: string;
  readonly orgId: string;
  readonly org: string;
};

export type Note = {
  readonly id: number;
  readonly title: string;
  readonly body: string;
  readonly color: NoteColor;
  readonly pinned: boolean;
  readonly author: string;
  readonly updatedAt: number;
};

export type NoteInput = { title: string; body: string; color: string; pinned: boolean };

// In memory: the data lasts until the server stops. The name and shared cache
// matter: Next.js can load this file once per route, and every copy must reach
// the same database.
const db = new DatabaseSync("file:trellis-sample?mode=memory&cache=shared", { enableForeignKeyConstraints: true });
db.exec(`
  CREATE TABLE IF NOT EXISTS organisations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    org_id TEXT NOT NULL REFERENCES organisations(id)
  );
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY,
    org_id TEXT NOT NULL REFERENCES organisations(id),
    author_id TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    color TEXT NOT NULL,
    pinned INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

if (!db.prepare("SELECT 1 FROM organisations").get()) {
  const now = Date.now();
  for (const org of seed.organisations) {
    db.prepare("INSERT INTO organisations (id, name) VALUES (?, ?)").run(org.id, org.name);
  }
  for (const user of seed.users) {
    db.prepare("INSERT INTO users (id, name, org_id) VALUES (?, ?, ?)").run(user.id, user.name, user.orgId);
  }
  for (const note of seed.notes) {
    const at = now - note.minutesAgo * 60_000;
    db.prepare(
      `INSERT INTO notes (org_id, author_id, title, body, color, pinned, created_at, updated_at)
       SELECT org_id, id, ?, ?, ?, ?, ?, ? FROM users WHERE id = ?`,
    ).run(note.title, note.body, noteColor(note.color), note.pinned ? 1 : 0, at, at, note.authorId);
  }
}

const USERS = "SELECT u.id, u.name, u.org_id, o.name AS org FROM users u JOIN organisations o ON o.id = u.org_id";

function toUser(row: Record<string, unknown>): User {
  return { id: String(row.id), name: String(row.name), orgId: String(row.org_id), org: String(row.org) };
}

// Unscoped: the session holds only a user id, and the org is known only after this lookup.
export function userById(id: string): User | undefined {
  const row = db.prepare(`${USERS} WHERE u.id = ?`).get(id);
  return row && toUser(row);
}

// Unscoped: the stand-in login lists every demo user. A real app has no such list.
export function demoUsers(): User[] {
  return db.prepare(`${USERS} ORDER BY o.name, u.name`).all().map(toUser);
}

export function dbFor(user: User) {
  return {
    /** Pinned first, then the most recently edited. */
    notes(): Note[] {
      return db
        .prepare(
          `SELECT n.id, n.title, n.body, n.color, n.pinned, n.updated_at, u.name AS author
           FROM notes n JOIN users u ON u.id = n.author_id
           WHERE n.org_id = ? ORDER BY n.pinned DESC, n.updated_at DESC, n.id DESC`,
        )
        .all(user.orgId)
        .map((row) => ({
          id: Number(row.id),
          title: String(row.title),
          body: String(row.body),
          color: noteColor(String(row.color)),
          pinned: row.pinned === 1,
          author: String(row.author),
          updatedAt: Number(row.updated_at),
        }));
    },
    /** The author is always the caller. */
    addNote({ title, body, color, pinned }: NoteInput): void {
      const now = Date.now();
      db.prepare(
        `INSERT INTO notes (org_id, author_id, title, body, color, pinned, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(user.orgId, user.id, title, body, noteColor(color), pinned ? 1 : 0, now, now);
    },
    // Each of these returns false when the user's organisation has no note with this id.
    updateNote(id: number, { title, body, color, pinned }: NoteInput): boolean {
      return (
        db
          .prepare("UPDATE notes SET title = ?, body = ?, color = ?, pinned = ?, updated_at = ? WHERE id = ? AND org_id = ?")
          .run(title, body, noteColor(color), pinned ? 1 : 0, Date.now(), id, user.orgId).changes > 0
      );
    },
    setPinned(id: number, pinned: boolean): boolean {
      return db.prepare("UPDATE notes SET pinned = ? WHERE id = ? AND org_id = ?").run(pinned ? 1 : 0, id, user.orgId).changes > 0;
    },
    deleteNote(id: number): boolean {
      return db.prepare("DELETE FROM notes WHERE id = ? AND org_id = ?").run(id, user.orgId).changes > 0;
    },
  };
}
