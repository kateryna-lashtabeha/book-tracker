import { prisma } from "./prisma";
import type { Prisma } from "../generated/prisma/client";

export type BookStatus = "want-to-read" | "reading" | "read";

export type Book = {
  id: number;
  title: string;
  author: string;
  status: BookStatus;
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
};

function toBook(row: BookRow): Book {
  return { ...row, status: row.status as BookStatus };
}

function toWhere(filter: BookFilter): Prisma.BookWhereInput {
  return {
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

export async function getBooks(filter: BookFilter = {}): Promise<Book[]> {
  const rows = await prisma.book.findMany({
    where: toWhere(filter),
    orderBy: { id: "asc" },
  });

  return rows.map(toBook);
}

export async function getBooksPage(
  filter: BookFilter,
  page: number,
  limit: number,
): Promise<{ books: Book[]; total: number }> {
  const where = toWhere(filter);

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

export async function getBookById(id: number): Promise<Book | null> {
  const row = await prisma.book.findUnique({ where: { id } });

  return row ? toBook(row) : null;
}

export async function createBook(input: {
  title: string;
  author: string;
  status: BookStatus;
}): Promise<Book> {
  const row = await prisma.book.create({ data: input });

  return toBook(row);
}

export async function updateBookStatus(
  id: number,
  status: BookStatus,
): Promise<Book | null> {
  const existing = await prisma.book.findUnique({ where: { id } });

  if (!existing) return null;

  const row = await prisma.book.update({
    where: { id },
    data: { status },
  });

  return toBook(row);
}

export function getStats(books: Book[]) {
  return {
    total: books.length,
    wantToRead: books.filter((book) => book.status === "want-to-read").length,
    reading: books.filter((book) => book.status === "reading").length,
    read: books.filter((book) => book.status === "read").length,
  };
}
export async function deleteBook(id: number): Promise<Book | null> {
  const existing = await prisma.book.findUnique({ where: { id } });

  if (!existing) return null;

  const deletedBook = await prisma.book.delete({
    where: { id },
  });

  return toBook(deletedBook);
}
