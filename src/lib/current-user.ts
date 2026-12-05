import { cookies } from "next/headers";
import { userById } from "@/db/tenant-db";
import type { User } from "@/db/tenant-db";
import { sessionUserId, SESSION_COOKIE } from "@/proxy";

/** The signed-in user. The proxy already refused a request without one, so a miss here is a bug. */
export async function currentUser(): Promise<User> {
  const userId = sessionUserId((await cookies()).get(SESSION_COOKIE)?.value);
  const user = userId ? userById(userId) : undefined;
  if (!user) throw new Error("No session: this route is not behind the proxy gate.");
  return user;
}
