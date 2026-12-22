import { NextRequest, NextResponse } from "next/server";
import { resolveRealLandmarkPhoto } from "@/lib/real-world-places";
import { Lang } from "@/types/trip";

const photoCache = new Map<string, string | null>();

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  const langParam = request.nextUrl.searchParams.get("lang") as Lang | null;
  const lang: Lang =
    langParam === "zh" || langParam === "en" || langParam === "de" ? langParam : "en";

  if (!q) {
    return NextResponse.json({ url: null });
  }

  const cacheKey = `v2:${lang}:${q.toLowerCase()}`;
  if (photoCache.has(cacheKey)) {
    return NextResponse.json(
      { url: photoCache.get(cacheKey) ?? null },
      { headers: { "Cache-Control": "public, max-age=86400" } }
    );
  }

  const url = await resolveRealLandmarkPhoto(q, lang);
  photoCache.set(cacheKey, url);

  return NextResponse.json(
    { url },
    {
      headers: {
        "Cache-Control": "public, max-age=86400",
      },
    }
  );
}
