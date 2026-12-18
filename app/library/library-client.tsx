"use client";

import { useEffect, useState } from "react";
import type { Book, BookStatus } from "@/lib/books";
import type { CatalogCandidate } from "@/lib/open-library";
import BookCover from "@/app/ui/book-cover";
import CatalogSearch from "./catalog-search";
import { attachCatalogData } from "./actions";

const STATUS_LABELS: Record<BookStatus, string> = {
  "want-to-read": "Want to read",
  reading: "Currently Reading",
  read: "Read",
};

const FILTERS: (BookStatus | "")[] = ["", "want-to-read", "reading", "read"];

export default function LibraryClient({
  initialBooks,
}: {
  initialBooks: Book[];
}) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [status, setStatus] = useState<BookStatus | "">("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bookToFindCover, setBookToFindCover] = useState<Book | null>(null);

  useEffect(() => {
    setBooks(initialBooks);
    setStatus("");
  }, [initialBooks]);

  async function loadBooks(nextStatus: BookStatus | "") {
    setError("");
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextStatus) params.set("status", nextStatus);
      const res = await fetch("/api/books?" + params.toString());
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          "Error " + res.status + ": " + (data.error || "unknown error"),
        );
      }
      const data = (await res.json()) as Book[];
      setBooks(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error: check if the server is running",
      );
    } finally {
      setLoading(false);
    }
  }

  function changeFilter(nextStatus: BookStatus | "") {
    setStatus(nextStatus);
    void loadBooks(nextStatus);
  }

  async function markAsRead(id: number) {
    setError("");
    try {
      const res = await fetch("/api/books/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "read" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          "Error " + res.status + ": " + (data.error || "unknown error"),
        );
      }
      await loadBooks(status);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error: check if the server is running",
      );
    }
  }

  async function handleAttachCatalog(candidate: CatalogCandidate) {
  if (!bookToFindCover) return;

  setError("");

  try {
    await attachCatalogData(bookToFindCover.id, candidate.key);
    setBookToFindCover(null);
    await loadBooks(status);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Could not attach catalog data to this book.",
    );
  }
}

  return (
    <div>
      <div>
        {FILTERS.map((value) => (
          <button
            key={value === "" ? "all" : value}
            onClick={() => changeFilter(value)}
          >
            {value === "" ? "All" : STATUS_LABELS[value]}
          </button>
        ))}
      </div>

      <p>{loading ? "Loading…" : null}</p>
      {error && <p style={{ color: "darkred", minHeight: "1.2em" }}>{error}</p>}

      <p>
        {books.length} {books.length === 1 ? "book" : "books"}
      </p>
      {bookToFindCover && (
        <CatalogSearch
          initialQuery={`${bookToFindCover.title} ${bookToFindCover.author ?? ""}`}
          onPick={handleAttachCatalog}
        />
      )}
      <ul>
        {books.map((book) => (
        <li key={book.id} className="flex items-start gap-4">
            <BookCover coverId={book.coverId} title={book.title} />
            {book.coverId === null && (
              <button onClick={() => setBookToFindCover(book)}>
                Find cover
              </button>
            )}

          <p className="font-medium">{book.title}</p>

          <p className="text-sm text-neutral-600">
            {book.author} · {STATUS_LABELS[book.status]}
          </p>

          {book.status !== "read" ? (
            <button onClick={() => void markAsRead(book.id)}>
              Mark as read
            </button>
          ) : null}

          {book.description && (
            <p className="mt-1 line-clamp-3 max-w-prose text-sm">
              {book.description}
            </p>
          )}
        </li>
      ))}
      </ul>
    </div>
  );
}
