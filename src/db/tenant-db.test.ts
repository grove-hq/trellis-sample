import { ESLint } from "eslint";
import { expect, test } from "vitest";
import { dbFor, userById } from "@/db/tenant-db";
import type { User } from "@/db/tenant-db";

function seeded(id: string): User {
  const user = userById(id);
  if (!user) throw new Error(`No seeded user ${id}`);
  return user;
}

const alice = seeded("alice");
const bob = seeded("bob");
const note = { title: "Acme only", body: "", color: "yellow", pinned: false };

test("a user sees only their own organisation's notes", () => {
  dbFor(alice).addNote(note);
  expect(dbFor(alice).notes().map((n) => n.title)).toContain("Acme only");
  expect(dbFor(bob).notes().map((n) => n.title)).not.toContain("Acme only");
});

test("a user cannot update, pin or delete another organisation's note, whatever id they guess", () => {
  const before = dbFor(alice).notes();
  const bobs = new Set(dbFor(bob).notes().map((n) => n.id));
  for (let id = 1; id <= Math.max(...before.map((n) => n.id)); id++) {
    if (bobs.has(id)) continue;
    expect(dbFor(bob).updateNote(id, { ...note, title: "Taken" })).toBe(false);
    expect(dbFor(bob).setPinned(id, true)).toBe(false);
    expect(dbFor(bob).deleteNote(id)).toBe(false);
  }
  expect(dbFor(alice).notes()).toEqual(before);
});

test("a new note's author is the caller, whatever the input says", () => {
  const input = { ...note, title: "Authored", authorId: "bob", author: "Bob" };
  dbFor(alice).addNote(input);
  expect(dbFor(alice).notes().find((n) => n.title === "Authored")?.author).toBe("Alice");
});

test("a note's color must be a palette name", () => {
  expect(() => dbFor(alice).addNote({ ...note, color: "bg-red-500" })).toThrow();
  const [first] = dbFor(alice).notes();
  expect(() => dbFor(alice).updateNote(first.id, { ...note, color: "purple" })).toThrow();
});

test("userById returns undefined for an unknown id", () => {
  expect(userById("mallory")).toBeUndefined();
});

// The fence is what keeps a second, unscoped connection from being opened.
test("only the tenant-scoped client may import the database driver", async () => {
  const eslint = new ESLint();
  const fenced = async (filePath: string) => {
    const [result] = await eslint.lintText(`import { DatabaseSync } from "node:sqlite";\nexport { DatabaseSync };\n`, { filePath });
    return result.messages.some((message) => message.ruleId === "trellis/confine-import");
  };
  expect(await fenced("src/app/api/notes/route.ts")).toBe(true);
  expect(await fenced("src/db/tenant-db.ts")).toBe(false);
});
