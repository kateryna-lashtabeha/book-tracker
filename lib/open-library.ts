const USER_AGENT = `BookTracker/1.0 (${process.env.OPENLIBRARY_CONTACT})`;

const SEARCH_FIELDS =
  "key,title,author_name,cover_i,isbn,first_publish_year,edition_count,language";

export type CatalogCandidate = {
  key: string;
  title: string;
  author: string | null;
  coverId: number | null;
  isbn: string | null;
  firstPublishYear: number | null;
  editionCount: number | null;
  language: string[];
};

export type CatalogSnapshot = {
  key: string;
  title: string;
  author: string | null;
  coverId: number | null;
  isbn: string | null;
  description: string | null;
};

async function catalogFetch(path: string, revalidate = 3600): Promise<unknown> {
  const res = await fetch(`https://openlibrary.org${path}`, {
    headers: {
      "User-Agent": USER_AGENT,
    },
    next: { revalidate },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Open Library error: ${res.status}`);
  }

  return res.json();
}

function pickIsbn(value: unknown): string | null {
  if (!Array.isArray(value)) return null;

  const isbns = value.filter(
    (item): item is string => typeof item === "string",
  );

  return isbns.find((isbn) => isbn.length === 13) ?? isbns[0] ?? null;
}

export async function searchCatalog(
  query: string,
): Promise<CatalogCandidate[]> {
  const params = new URLSearchParams({
    q: query,
    fields: SEARCH_FIELDS,
    limit: "10",
  });
  const data = await catalogFetch(`/search.json?${params.toString()}`);
  if (
    typeof data !== "object" ||
    data === null ||
    !("docs" in data) ||
    !Array.isArray(data.docs)
  ) {
    return [];
  }
  const docs: unknown[] = data.docs;
  const validDocs = docs.filter(
    (doc): doc is Record<string, unknown> =>
      typeof doc === "object" && doc !== null,
  );

  return validDocs.map((doc): CatalogCandidate => {
    const key = typeof doc.key === "string" ? doc.key : "";
    const title = typeof doc.title === "string" ? doc.title : "Untitled";
    const author = Array.isArray(doc.author_name)
      ? (doc.author_name.find(
          (name): name is string => typeof name === "string",
        ) ?? null)
      : null;
    const coverId = typeof doc.cover_i === "number" ? doc.cover_i : null;
    const isbn = pickIsbn(doc.isbn);
    const firstPublishYear =
      typeof doc.first_publish_year === "number"
        ? doc.first_publish_year
        : null;

    const editionCount =
      typeof doc.edition_count === "number" ? doc.edition_count : null;
    const language = Array.isArray(doc.language)
      ? doc.language.filter((item): item is string => typeof item === "string")
      : [];
    return {
      key,
      title,
      author,
      coverId,
      isbn,
      firstPublishYear,
      editionCount,
      language,
    };
  });
}

function normalizeDescription(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;

  if (
    value &&
    typeof value === "object" &&
    typeof (value as { value?: unknown }).value === "string"
  ) {
    return (value as { value: string }).value.trim() || null;
  }

  return null;
}

export async function fetchCatalogSnapshot(
  key: string,
): Promise<CatalogSnapshot | null> {
  if (!/^\/works\/OL\d+W$/.test(key)) return null;

  const work = (await catalogFetch(`${key}.json`, 0)) as {
    title?: unknown;
    description?: unknown;
    covers?: unknown;
  };

  let coverId =
    Array.isArray(work.covers) && typeof work.covers[0] === "number"
      ? work.covers[0]
      : null;

  let isbn: string | null = null;
  let author: string | null = null;

  const editions = (await catalogFetch(`${key}/editions.json?limit=5`, 0)) as {
    entries?: Array<Record<string, unknown>>;
  };

  const first = editions.entries?.[0];

  if (first) {
    if (coverId === null && Array.isArray(first.covers)) {
      coverId = typeof first.covers[0] === "number" ? first.covers[0] : null;
    }

    isbn = pickIsbn(first.isbn_13) ?? pickIsbn(first.isbn_10);
  }

  return {
    key,
    title: typeof work.title === "string" ? work.title : "Untitled",
    author,
    coverId,
    isbn,
    description: normalizeDescription(work.description),
  };
}
