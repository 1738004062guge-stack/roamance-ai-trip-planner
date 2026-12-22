import { NextRequest, NextResponse } from "next/server";
import { findPopularCitySeed } from "@/data/popular-cities";
import { haversineKm, resolveRealLandmarkPhoto } from "@/lib/real-world-places";
import { Lang, StopCategory } from "@/types/trip";

export interface PlaceSearchResult {
  id: string;
  name: string;
  subtitle: string;
  address: string;
  category: StopCategory;
  lat: number;
  lng: number;
  distanceKm: number;
  imageUrl: string;
  landmarkQuery: string;
  durationMinutes: number;
  estimatedCost: number;
  description: string;
  photoTip: string;
}

interface NominatimHit {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  class?: string;
}

const HEADERS = {
  "User-Agent": "RoamanceTravelApp/1.0 (https://roamance.travel; contact@roamance.travel)",
  Accept: "application/json",
};

function inferCategory(cls: string, type: string, name: string): StopCategory {
  const combined = `${cls} ${type} ${name}`.toLowerCase();
  if (/(restaurant|cafe|food|market|bar|bakery|ramen|sushi|火锅|餐厅|美食|小吃|早茶|市场|夜市|老字号|咖啡)/.test(combined)) {
    return "food";
  }
  if (/(museum|gallery|art|exhibition|博物|美术馆|艺术馆|纪念馆)/.test(combined)) {
    return "museum";
  }
  if (/(park|garden|lake|mountain|beach|forest|island|自然|公园|湖|山|海滩|植物园|花园)/.test(combined)) {
    return "nature";
  }
  if (/(shop|mall|street|alley|quarter|街|巷|广场|商圈|步行街)/.test(combined)) {
    return "walk";
  }
  return "sight";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const city = (searchParams.get("city") || "").trim();
  const mode = searchParams.get("mode") === "hotel" ? "hotel" : "place";
  const lang = ((searchParams.get("lang") || "zh") as Lang);
  const centerLat = Number(searchParams.get("lat"));
  const centerLng = Number(searchParams.get("lng"));
  const hasCenter = Number.isFinite(centerLat) && Number.isFinite(centerLng);

  if (!query || query.length < 1) {
    return NextResponse.json({ results: [] });
  }

  const results: PlaceSearchResult[] = [];
  const lowerQ = query.toLowerCase();

  // 1. For place searches, check curated popular city spots FIRST for instant exact hits!
  if (mode === "place" && city) {
    const seed = findPopularCitySeed(city);
    if (seed) {
      const matched = seed.spots.filter(
        (sp) =>
          sp.title.zh.toLowerCase().includes(lowerQ) ||
          sp.title.en.toLowerCase().includes(lowerQ) ||
          sp.title.de.toLowerCase().includes(lowerQ) ||
          sp.description[lang].toLowerCase().includes(lowerQ)
      );
      const photos = await Promise.all(
        matched.slice(0, 4).map((sp) => resolveRealLandmarkPhoto(sp.landmarkQuery, "en"))
      );
      matched.slice(0, 4).forEach((sp, idx) => {
        const dist = hasCenter ? haversineKm(centerLat, centerLng, sp.lat, sp.lng) : 0;
        results.push({
          id: `seed-hit-${idx}-${Date.now()}`,
          name: sp.title[lang],
          subtitle: sp.subtitle[lang],
          address: `${seed.name[lang]} · ${sp.title[lang]}`,
          category: sp.category,
          lat: sp.lat,
          lng: sp.lng,
          distanceKm: Number(dist.toFixed(1)),
          imageUrl: photos[idx] || "",
          landmarkQuery: sp.landmarkQuery,
          durationMinutes: sp.durationMinutes,
          estimatedCost: sp.cost,
          description: sp.description[lang],
          photoTip: sp.photoTip[lang],
        });
      });
    }
  }

  // 2. Query OpenStreetMap Nominatim bounded around the destination city
  try {
    const acceptLang = lang === "zh" ? "zh-CN,zh,en" : lang === "de" ? "de,en" : "en";
    const fullQuery = city && !lowerQ.includes(city.toLowerCase()) ? `${query}, ${city}` : query;
    const viewboxParam = hasCenter
      ? `&viewbox=${(centerLng - 0.45).toFixed(4)},${(centerLat + 0.45).toFixed(4)},${(
          centerLng + 0.45
        ).toFixed(4)},${(centerLat - 0.45).toFixed(4)}`
      : "";

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      fullQuery
    )}&format=jsonv2&limit=6&accept-language=${acceptLang}${viewboxParam}`;

    const res = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(4500),
    });

    if (res.ok) {
      const hits = (await res.json()) as NominatimHit[];
      const filtered = hits
        .map((h) => {
          const lat = Number(h.lat);
          const lng = Number(h.lon);
          const dist = hasCenter ? haversineKm(centerLat, centerLng, lat, lng) : 0;
          return { h, lat, lng, dist };
        })
        .filter((x) => Number.isFinite(x.lat) && Number.isFinite(x.lng) && (!hasCenter || x.dist <= 65))
        .slice(0, 5);

      const photos =
        mode === "place"
          ? await Promise.all(
              filtered.map((item) => {
                const nm = (item.h.name || item.h.display_name.split(",")[0]).trim();
                return resolveRealLandmarkPhoto(nm, lang);
              })
            )
          : filtered.map(() => null);

      filtered.forEach((item, idx) => {
        const cleanName = (item.h.name || item.h.display_name.split(",")[0]).split(/[;；/]/)[0].trim();
        if (!cleanName) return;
        const dup = results.some(
          (r) =>
            r.name.toLowerCase() === cleanName.toLowerCase() ||
            haversineKm(r.lat, r.lng, item.lat, item.lng) < 0.08
        );
        if (dup) return;

        const category = inferCategory(item.h.class || "", item.h.type || "", cleanName);
        const shortAddr = item.h.display_name.split(",").slice(0, 3).join(", ").trim();

        results.push({
          id: `nom-${item.h.place_id}`,
          name: cleanName,
          subtitle:
            mode === "hotel"
              ? shortAddr
              : `${city || ""} · ${item.dist.toFixed(1)} km`.replace(/^ · /, ""),
          address: shortAddr,
          category,
          lat: Number(item.lat.toFixed(5)),
          lng: Number(item.lng.toFixed(5)),
          distanceKm: Number(item.dist.toFixed(1)),
          imageUrl: photos[idx] || "",
          landmarkQuery: cleanName,
          durationMinutes: category === "food" ? 75 : category === "museum" ? 105 : 75,
          estimatedCost: category === "food" ? 150 : category === "museum" ? 80 : 0,
          description:
            lang === "en"
              ? `Custom-added ${city} destination: ${shortAddr}.`
              : lang === "de"
              ? `Persönlich hinzugefügter Stopp in ${city}: ${shortAddr}.`
              : `你手动加入行程的${city}真实目的地：${shortAddr}。`,
          photoTip:
            lang === "en"
              ? "Check golden hour lighting and arrive slightly ahead of peak crowds."
              : lang === "de"
              ? "Am schönsten im weichen Morgen- oder Abendlicht."
              : "建议避开高峰时段前往，结合当日黄金光线拍摄效果最佳。",
        });
      });
    }
  } catch (err) {
    console.warn("[GET /api/search-place] Nominatim lookup failed:", err);
  }

  return NextResponse.json({ results: results.slice(0, 6) });
}
