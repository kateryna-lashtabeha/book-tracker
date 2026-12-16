import { auth } from "@/auth";

// Returns logged-in user ID or null.
export async function requireUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
