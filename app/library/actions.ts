"use server";

import { revalidatePath } from "next/cache";
import {
  createBook,
  createBookFromCatalog,
  findByCatalogKey,
  STATUSES,
  type BookStatus,
} from "@/lib/books";

import { fetchCatalogSnapshot } from "@/lib/open-library";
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

export async function addBookFromCatalog(
  openLibraryKey: string,
  status: string,
  title: string,
  author: string,
) {
  const userId = await requireUserId();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const cleanTitle = title.trim().slice(0, 300);
  const cleanAuthor = author.trim().slice(0, 200);

  if (!cleanTitle || !cleanAuthor) {
    throw new Error("Title and author are required");
  }

  if (!STATUSES.includes(status as BookStatus)) {
    throw new Error("Invalid status");
  }
  const existingBook = await findByCatalogKey(userId, openLibraryKey);

  if (existingBook) {
    return { alreadyInLibrary: true as const };
  }
  const snapshot = await fetchCatalogSnapshot(openLibraryKey);

  if (!snapshot) {
    throw new Error("Book not found in catalog");
  }
  await createBookFromCatalog(userId, {
    title: cleanTitle,
    author: cleanAuthor,
    status: status as BookStatus,
    openLibraryKey: snapshot.key,
    isbn: snapshot.isbn,
    coverId: snapshot.coverId,
    description: snapshot.description,
  });

  revalidatePath("/library");
  revalidatePath("/stats");

  return { alreadyInLibrary: false as const };
}
