import { NextRequest, NextResponse } from "next/server";
import { requireUserId } from "@/lib/require-user";
import { searchCatalog } from "@/lib/open-library";

export async function GET(request: NextRequest) {
  const userId = await requireUserId();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 3) {
    return NextResponse.json({ results: [] });
  }
  try {
    const results = await searchCatalog(q);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "Catalog unavailable" }, { status: 502 });
  }
}
