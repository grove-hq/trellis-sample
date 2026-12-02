"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dbFor } from "@/db/tenant-db";
import { currentUser } from "@/lib/current-user";
import { SESSION_COOKIE } from "@/proxy";

export async function addNote(formData: FormData): Promise<void> {
  const text = String(formData.get("text") ?? "").trim();
  if (text) dbFor(await currentUser()).addNote(text);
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
