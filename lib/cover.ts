export function coverUrl(
  coverId: number,
  size: "S" | "M" | "L" = "M",
): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg?default=false`;
}