"use server";

import { revalidatePath } from "next/cache";
import { createBook, STATUSES, type BookStatus } from "@/lib/books";
import { requireUserId } from "@/lib/require-user";

export async function addBook(formData: FormData) {
  const userId = await requireUserId();

  if (!userId) {
    throw new Error("Unauthorized");
  }
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const status = String(formData.get("status") ?? "want-to-read");

  if (!title || !author) return;
  if (!STATUSES.includes(status as BookStatus)) return;

  await createBook(userId, {
    title,
    author,
    status: status as BookStatus,
  });

  revalidatePath("/library");
  revalidatePath("/stats");
}
