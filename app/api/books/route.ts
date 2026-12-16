import { type NextRequest, NextResponse } from "next/server";
import { requireUserId } from "@/lib/require-user";
import {
  getBooksPage,
  createBook,
  STATUSES,
  type BookStatus,
} from "@/lib/books";

export async function GET(request: NextRequest) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const status = request.nextUrl.searchParams.get("status");
  const q = request.nextUrl.searchParams.get("q");
  const pageParam = request.nextUrl.searchParams.get("page");
  const limitParam = request.nextUrl.searchParams.get("limit");

  const page = pageParam === null ? 1 : Number(pageParam);
  const limit = limitParam === null ? 10 : Number(limitParam);

  if (status && !STATUSES.includes(status as BookStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1
  ) {
    return NextResponse.json(
      { error: "Invalid pagination parameters" },
      { status: 400 },
    );
  }
  const { books, total } = await getBooksPage(
    userId,
    {
      ...(status ? { status: status as BookStatus } : {}),
      ...(q?.trim() ? { q: q.trim() } : {}),
    },
    page,
    limit,
  );

  return NextResponse.json(books, {
    headers: {
      "X-Total-Count": String(total),
    },
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;

  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("title" in body) ||
    !("author" in body) ||
    !("status" in body)
  ) {
    return NextResponse.json({ error: "Invalid book data" }, { status: 400 });
  }

  if (
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.author !== "string" ||
    !body.author.trim() ||
    typeof body.status !== "string" ||
    !STATUSES.includes(body.status as BookStatus)
  ) {
    return NextResponse.json({ error: "Invalid book data" }, { status: 400 });
  }

  try {
    const newBook = await createBook(userId, {
      title: body.title.trim(),
      author: body.author.trim(),
      status: body.status as BookStatus,
    });

    return NextResponse.json(newBook, { status: 201 });
  } catch (error) {
    console.error("Failed to create book:", error);

    return NextResponse.json(
      { error: "Failed to create book" },
      { status: 500 },
    );
  }
}
