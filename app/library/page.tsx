import { Suspense } from "react";
import { getBooks } from "@/lib/books";
import LibraryClient from "./library-client";
import { addBook } from "./actions";
import { requireUserId } from "@/lib/require-user";
import { redirect } from "next/navigation";
import CatalogSearch from "./catalog-search";

async function LibraryContent() {
  const userId = await requireUserId();

  if (!userId) {
    redirect("/");
  }
  const books = await getBooks(userId);

  return <LibraryClient initialBooks={books} />;
}

export default function LibraryPage() {
  return (
    <main
      style={{
        maxWidth: 640,
        margin: "2rem auto",
        padding: "0 1rem",
      }}
    >
      <h1>My Library</h1>

      <Suspense fallback={<p>Loading books...</p>}>
        <LibraryContent />
      </Suspense>

      <h2>Add a book</h2>

      <CatalogSearch />

      <form action={addBook}>
        <input name="title" placeholder="Title" required />
        <input name="author" placeholder="Author" required />
        <select name="status" defaultValue="want-to-read">
          <option value="want-to-read">Want to Read</option>
          <option value="reading">Currently Reading</option>
          <option value="read">Read</option>
        </select>
        <button type="submit">Add</button>
      </form>
    </main>
  );
}
