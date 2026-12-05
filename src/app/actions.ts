"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dbFor } from "@/db/tenant-db";
import type { NoteInput } from "@/db/tenant-db";
import { currentUser } from "@/lib/current-user";
import { SESSION_COOKIE } from "@/proxy";

function noteInput(formData: FormData): NoteInput {
  return {
    title: String(formData.get("title") ?? "").trim(),
    body: String(formData.get("body") ?? "").replaceAll("\r\n", "\n").trimEnd(),
    color: String(formData.get("color") ?? "default"),
    pinned: formData.get("pinned") === "on",
  };
}

export async function createNote(formData: FormData): Promise<void> {
  const input = noteInput(formData);
  if (input.title || input.body) dbFor(await currentUser()).addNote(input);
  revalidatePath("/");
}

export async function updateNote(formData: FormData): Promise<void> {
  dbFor(await currentUser()).updateNote(Number(formData.get("id")), noteInput(formData));
  revalidatePath("/");
}

export async function togglePin(formData: FormData): Promise<void> {
  dbFor(await currentUser()).setPinned(Number(formData.get("id")), formData.get("pinned") === "true");
  revalidatePath("/");
}

export async function deleteNote(formData: FormData): Promise<void> {
  dbFor(await currentUser()).deleteNote(Number(formData.get("id")));
  revalidatePath("/");
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
