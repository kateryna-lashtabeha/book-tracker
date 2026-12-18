import { prisma } from "./prisma";
import type { Prisma } from "../generated/prisma/client";

export type BookStatus = "want-to-read" | "reading" | "read";

export type Book = {
  id: number;
  title: string;
  author: string;
  status: BookStatus;
  coverId: number | null;
  description: string | null;
};

export const STATUSES: BookStatus[] = ["want-to-read", "reading", "read"];

export type BookFilter = {
  status?: BookStatus;
  q?: string;
};

type BookRow = {
  id: number;
  title: string;
  author: string;
  status: string;
  userId: string | null;
  openLibraryKey: string | null;
  isbn: string | null;
  coverId: number | null;
  description: string | null;
};

function toBook(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    status: row.status as BookStatus,
    coverId: row.coverId,
    description: row.description,
  };
}

function toWhere(userId: string, filter: BookFilter): Prisma.BookWhereInput {
  return {
    userId,
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.q
      ? {
          OR: [
            { title: { contains: filter.q, mode: "insensitive" } },
            { author: { contains: filter.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function getBooks(
  userId: string,
  filter: BookFilter = {},
): Promise<Book[]> {
  const rows = await prisma.book.findMany({
    where: toWhere(userId, filter),
    orderBy: { id: "asc" },
  });

  return rows.map(toBook);
}

export async function getBooksPage(
  userId: string,
  filter: BookFilter,
  page: number,
  limit: number,
): Promise<{ books: Book[]; total: number }> {
  const where = toWhere(userId, filter);

  const [rows, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.book.count({ where }),
  ]);

  return {
    books: rows.map(toBook),
    total,
  };
}

export async function getBookById(
  userId: string,
  id: number,
): Promise<Book | null> {
  const row = await prisma.book.findFirst({
    where: { id, userId },
  });

  return row ? toBook(row) : null;
}

export async function createBook(
  userId: string,
  input: {
    title: string;
    author: string;
    status: BookStatus;
  },
): Promise<Book> {
  const row = await prisma.book.create({
    data: {
      ...input,
      userId,
    },
  });

  return toBook(row);
}

export async function updateBookStatus(
  userId: string,
  id: number,
  status: BookStatus,
): Promise<Book | null> {
  const { count } = await prisma.book.updateMany({
    where: { id, userId },
    data: { status },
  });

  if (count === 0) return null;

  return getBookById(userId, id);
}

export async function attachCatalogToBook(
  userId: string,
  bookId: number,
  data: {
    openLibraryKey: string;
    isbn: string | null;
    coverId: number | null;
    description: string | null;
  },
): Promise<void> {
  const result = await prisma.book.updateMany({
    where: { id: bookId, userId },
    data,
  });

  if (result.count === 0) {
    throw new Error("Book not found");
  }
}

export function getStats(books: Book[]) {
  return {
    total: books.length,
    wantToRead: books.filter((book) => book.status === "want-to-read").length,
    reading: books.filter((book) => book.status === "reading").length,
    read: books.filter((book) => book.status === "read").length,
  };
}

export async function deleteBook(
  userId: string,
  id: number,
): Promise<Book | null> {
  const existing = await prisma.book.findFirst({
    where: { id, userId },
  });

  if (!existing) return null;

  const result = await prisma.book.deleteMany({
    where: { id, userId },
  });

  if (result.count === 0) return null;

  return toBook(existing);
}

export async function findByCatalogKey(userId: string, openLibraryKey: string) {
  return prisma.book.findFirst({
    where: {
      userId,
      openLibraryKey,
    },
  });
}

export async function createBookFromCatalog(
  userId: string,
  data: {
    title: string;
    author: string;
    status: BookStatus;
    openLibraryKey: string;
    isbn: string | null;
    coverId: number | null;
    description: string | null;
  },
) {
  const row = await prisma.book.create({
    data: {
      userId,
      ...data,
    },
  });

  return toBook(row);
}
