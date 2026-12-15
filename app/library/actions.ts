"use server";

import { revalidatePath } from "next/cache";
import { createBook, STATUSES, type BookStatus } from "@/lib/books";

export async function addBook(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const status = String(formData.get("status") ?? "want-to-read");

  if (!title || !author) return;
  if (!STATUSES.includes(status as BookStatus)) return;

  await createBook({
    title,
    author,
    status: status as BookStatus,
  });

  revalidatePath("/library");
  revalidatePath("/stats");
}
