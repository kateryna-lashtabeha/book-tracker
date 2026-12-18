"use client";

import { useEffect, useState } from "react";
import type { CatalogCandidate } from "@/lib/open-library";
import { addBookFromCatalog } from "./actions";

function CatalogResult({ book }: { book: CatalogCandidate }) {
  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author ?? "");
  const [status, setStatus] = useState("want-to-read");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd() {
    setSaving(true);
    setMessage("");

    try {
      const result = await addBookFromCatalog(book.key, status, title, author);

      setMessage(
        result.alreadyInLibrary
          ? "This book is already in your library."
          : "Book added successfully!",
      );
    } catch {
      setMessage("Could not add the book.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <li>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="Book title"
        />
        <input
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          aria-label="Book author"
        />
      </li>
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="want-to-read">Want to Read</option>
        <option value="reading">Currently Reading</option>
        <option value="read">Read</option>
      </select>
      <button onClick={handleAdd} disabled={saving}>
        {saving ? "Adding..." : "Add to library"}
      </button>
      {message && <p>{message}</p>}
    </>
  );
}
export default function CatalogSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CatalogCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const trimmedQuery = query.trim();
    const controller = new AbortController();
    setError(null);

    if (trimmedQuery.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Catalog unavailable");
        }
        const data: { results: CatalogCandidate[] } = await response.json();
        setResults(data.results);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError("Catalog unavailable");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, retryCount]);

  return (
    <section>
      <h2>Search Open Library</h2>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by title or author"
      />
      {loading && <p>Searching...</p>}
      {error && (
        <button onClick={() => setRetryCount((count) => count + 1)}>
          Retry
        </button>
      )}
      <ul>
        {results.map((book) => (
          <li key={book.key}>
            <ul>
              <CatalogResult key={book.key} book={book} />
            </ul>
            <input defaultValue={book.title} aria-label="Book title" />
            <input defaultValue={book.author ?? ""} aria-label="Book author" />
            <p>Year: {book.firstPublishYear ?? "Unknown"}</p>
            <p>Editions: {book.editionCount ?? "Unknown"}</p>
          </li>
        ))}
        {!loading &&
          !error &&
          query.trim().length >= 3 &&
          results.length === 0 && (
            <p>
              Nothing found. Try another spelling, search by author, or add the
              book manually.
            </p>
          )}
      </ul>
    </section>
  );
}
