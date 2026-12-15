import { connection, NextResponse } from "next/server";
import { getBooks } from "@/lib/books";
import { getStats } from "@/lib/books";

export async function GET() {
  await connection();
  const books = await getBooks();
  const stats = getStats(books);
  return NextResponse.json(stats);
}
