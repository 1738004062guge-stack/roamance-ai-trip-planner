import { NextRequest, NextResponse } from "next/server";
import { findPopularCitySeed } from "@/data/popular-cities";
import {
  discoverRealCityProfile,
  formatDurationLabel,
  haversineKm,
  RealLandmark,
  resolveRealLandmarkPhoto,
} from "@/lib/real-world-places";
import { isCategoryIndoorFriendly } from "@/lib/travel-intelligence";
import { Lang, TripStop } from "@/types/trip";

interface SwapLandmarkRequest {
  destination: string;
  lang: Lang;
  currentStop: TripStop;
  excludeTitles: string[];
  preferIndoor?: boolean;
}

function makePhotoTip(lang: Lang, isIndoor: boolean): string {
  if (lang === "en") {
    return isIndoor
      ? "Capture the grand interior architecture and curated galleries in natural skylight (no flash)."
      : "Step back slightly to frame the full landmark facade in crisp daylight.";
  }
  if (lang === "de") {
    return isIndoor
      ? "Fotografiere die beeindruckende Innenarchitektur und Säle im Tageslicht (ohne Blitz)."
      : "Mit etwas Abstand lässt sich die gesamte Fassade des Wahrzeichens harmonisch einfangen.";
  }
  return isIndoor
    ? "推荐拍摄建筑中庭挑高与光影穹顶，室内展厅请关闭闪光灯文明拍摄。"
    : "站在广场或对岸稍远处广角取景，上午顺光或傍晚柔和光线最出片。";
}

function buildStopFromReal(
  lm: RealLandmark,
  base: TripStop,
  cityName: string,
  lang: Lang,
  isRainySwap: boolean
): TripStop {
  const cost =
    lm.category === "museum"
      ? 90
      : lm.category === "food"
      ? 160
      : lm.category === "sight"
      ? 60
      : 30;
  return {
    id: `swap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: base.time,
    duration: formatDurationLabel(lm.durationMinutes, lang),
    title: lm.title,
    subtitle: lm.subtitle,
    category: lm.category,
    neighborhood: cityName,
    description: lm.description,
    photoTip: makePhotoTip(lang, isRainySwap || lm.category === "museum"),
    tags: isRainySwap
      ? lang === "en"
        ? ["Rainy-Day Indoor", "Nearby Classic"]
        : lang === "de"
        ? ["Regen-Alternative", "Indoor-Klassiker"]
        : ["雨天室内优选", "同片区顺路"]
      : lang === "en"
      ? ["Nearby Swap", "Iconic Sight"]
      : lang === "de"
      ? ["Nahe Alternative", "Klassiker"]
      : ["顺路精选替换", "经典地标"],
    estimatedCost: cost,
    lat: lm.lat,
    lng: lm.lng,
    address: `${cityName} · ${lm.title}`,
    imageUrl: lm.imageUrl,
    landmarkQuery: lm.landmarkQuery,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SwapLandmarkRequest;
    const lang: Lang = body.lang || "zh";
    const popularSeed = findPopularCitySeed(body.destination);
    const excludeLower = (body.excludeTitles || []).map((t) =>
      t.toLowerCase().replace(/[\s()（）\-·&]/g, "")
    );

    const popularCandidates: RealLandmark[] = (popularSeed?.spots || [])
      .map((sp, idx) => ({
        title: sp.title[lang],
        subtitle: sp.subtitle[lang],
        description: sp.description[lang],
        category: sp.category,
        lat: sp.lat,
        lng: sp.lng,
        imageUrl: "",
        landmarkQuery: sp.landmarkQuery,
        durationMinutes: sp.durationMinutes,
        monthlyViews: 120000 - idx * 2000,
        isNightHighlight: Boolean(sp.isNightHighlight),
        score: 165 - idx,
        photoTip: sp.photoTip[lang],
        estimatedCost: sp.cost,
      }))
      .filter((lm) => {
        const norm = lm.title.toLowerCase().replace(/[\s()（）\-·&]/g, "");
        return !excludeLower.some((ex) => ex === norm || ex.includes(norm) || norm.includes(ex));
      });

    const profile =
      popularCandidates.length >= 2
        ? null
        : await discoverRealCityProfile(body.destination, lang);

    const wikiCandidates = (profile?.landmarks || []).filter((lm) => {
      const norm = lm.title.toLowerCase().replace(/[\s()（）\-·&]/g, "");
      return (
        !excludeLower.some((ex) => ex === norm || ex.includes(norm) || norm.includes(ex)) &&
        !popularCandidates.some((p) => {
          const pNorm = p.title.toLowerCase().replace(/[\s()（）\-·&]/g, "");
          return pNorm === norm || pNorm.includes(norm) || norm.includes(pNorm);
        })
      );
    });

    const candidates = [...popularCandidates, ...wikiCandidates];

    if (candidates.length === 0) {
      return NextResponse.json(
        { error: "All discovered landmarks are already in your itinerary" },
        { status: 404 }
      );
    }

    const scored = candidates
      .map((lm) => {
        const dist = haversineKm(body.currentStop.lat, body.currentStop.lng, lm.lat, lm.lng);
        const indoorBonus =
          body.preferIndoor && isCategoryIndoorFriendly(lm.category, lm.title) ? 120 : 0;
        // Prefer close & famous landmarks (顺路 + 经典!)
        const proximityScore = Math.max(0, 65 - dist * 7);
        return { lm, totalScore: lm.score * 0.65 + proximityScore + indoorBonus, dist };
      })
      .sort((a, b) => b.totalScore - a.totalScore);

    const picked = scored[0].lm;
    if (!picked.imageUrl && picked.landmarkQuery) {
      picked.imageUrl = (await resolveRealLandmarkPhoto(picked.landmarkQuery, "en")) || "";
    }

    const cityName = popularSeed?.name[lang] || profile?.name || body.destination;
    const replacement = buildStopFromReal(
      picked,
      body.currentStop,
      cityName,
      lang,
      Boolean(body.preferIndoor)
    );
    if (picked.photoTip) replacement.photoTip = picked.photoTip;
    if (picked.estimatedCost !== undefined) replacement.estimatedCost = picked.estimatedCost;

    return NextResponse.json({
      stop: replacement,
      distanceFromPreviousKm: Number(scored[0].dist.toFixed(1)),
    });
  } catch (error) {
    console.error("[POST /api/swap-landmark]", error);
    return NextResponse.json({ error: "Failed to swap landmark" }, { status: 500 });
  }
}
