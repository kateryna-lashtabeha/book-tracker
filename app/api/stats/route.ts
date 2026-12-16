import { connection, NextResponse } from "next/server";
import { getBooks, getStats } from "@/lib/books";
import { requireUserId } from "@/lib/require-user";

export async function GET() {
  await connection();
  const userId = await requireUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const books = await getBooks(userId);
  const stats = getStats(books);
  return NextResponse.json(stats);
}
