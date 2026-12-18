"use client";

import { useEffect, useState } from "react";
import type { CatalogCandidate } from "@/lib/open-library";
import { addBookFromCatalog } from "./actions";
import BookCover from "@/app/ui/book-cover";

// function CatalogResult({ book }: { book: CatalogCandidate }) {
//   return (
//     <div className="flex items-start gap-3">
//       <BookCover coverId={book.coverId} title={book.title} />

//       <div>
//         <p className="font-medium">{book.title}</p>
//         <p className="text-sm text-neutral-600">
//           {book.author ?? "Unknown author"}
//         </p>
//         <p className="text-sm">
//           Year: {book.firstPublishYear ?? "Unknown"}
//         </p>
//       </div>
//     </div>
//   );
// }

function AddCatalogResult({ book }: { book: CatalogCandidate }) {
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
    <div className="flex items-start gap-3">
    <BookCover coverId={book.coverId} title={book.title} />

    <div>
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
      <p className="text-sm">
        Year: {book.firstPublishYear ?? "Unknown"}
      </p>
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        >
        <option value="want-to-read">Want to read</option>
        <option value="reading">Reading</option>
        <option value="read">Read</option>
      </select>

      <button onClick={handleAdd} disabled={saving}>
        {saving ? "Adding..." : "Add to library"}
      </button>

      {message && <p>{message}</p>}
    </div>
  </div>
  );
}

type CatalogSearchProps = {
  initialQuery?: string;
  onPick?: (candidate: CatalogCandidate) => void;
};

export default function CatalogSearch({
  initialQuery = "",
  onPick,
}: CatalogSearchProps) {
  const [query, setQuery] = useState(initialQuery);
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
        <div>
            <p>{error}</p>
            <button onClick={() => setRetryCount((count) => count + 1)}>
            Retry
            </button>
        </div>
      )}
      <ul>
        {results.map((book) => (
          <li key={book.key}>
            {onPick ? (
                <div className="flex items-start gap-3">
                    <BookCover coverId={book.coverId} title={book.title} />

                    <div>
                    <p className="font-medium">{book.title}</p>
                    <p className="text-sm text-neutral-600">
                        {book.author ?? "Unknown author"}
                    </p>
                    <p className="text-sm">
                        Year: {book.firstPublishYear ?? "Unknown"}
                    </p>

                    <button onClick={() => onPick(book)}>
                        Select this book
                    </button>
                    </div>
                </div>
                ) : (
                <AddCatalogResult book={book} />
                )}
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
