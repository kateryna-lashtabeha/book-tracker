import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const books = await prisma.book.findMany();

  return NextResponse.json(books);
}
export async function POST() {
  const book = await prisma.book.create({
    data: {
      title: "Emma",
      author: "Jane Austen",
      status: "read",
    },
  });

  return NextResponse.json(book);
}
export async function PATCH() {
  const book = await prisma.book.update({
    where: {
      id: 9,
    },
    data: {
      status: "reading",
    },
  });

  return NextResponse.json(book);
}
export async function DELETE() {
  const book = await prisma.book.delete({
    where: {
      id: 9,
    },
  });

  return NextResponse.json(book);
}
