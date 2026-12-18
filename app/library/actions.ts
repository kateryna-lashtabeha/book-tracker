"use server";

import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import {
  createBook,
  createBookFromCatalog,
  getBookById,
  attachCatalogToBook,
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

export async function attachCatalogData(
  bookId: number,
  openLibraryKey: string,
) {
  const userId = await requireUserId();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const book = await getBookById(userId, bookId);

  if (!book) {
    throw new Error("Book not found");
  }

  const snapshot = await fetchCatalogSnapshot(openLibraryKey);

  if (!snapshot) {
    throw new Error("Book not found in catalog");
  }

  try {
    await attachCatalogToBook(userId, bookId, {
        openLibraryKey: snapshot.key,
        isbn: snapshot.isbn,
        coverId: snapshot.coverId,
        description: snapshot.description,
    });
    } catch (error) {
    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
    ) {
        throw new Error(
        "This catalog entry is already attached to another book",
        );
    }

    throw error;
    }

  revalidatePath("/library");

  return { attached: true as const };
}