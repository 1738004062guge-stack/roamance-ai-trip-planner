import { NextRequest, NextResponse } from "next/server";
import { findPopularCitySeed } from "@/data/popular-cities";
import {
  discoverRealCityProfile,
  formatDurationLabel,
  haversineKm,
  RealLandmark,
  resolveRealLandmarkPhoto,
} from "@/lib/real-world-places";
import {
  isCategoryIndoorFriendly,
  isStopOutdoorExposed,
} from "@/lib/travel-intelligence";
import { Lang, TripPlan, TripStop } from "@/types/trip";

interface RainyModeRequest {
  trip: TripPlan;
  dayNumber: number;
  lang: Lang;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RainyModeRequest;
    const lang: Lang = body.lang || body.trip.lang || "zh";
    const dayObj = body.trip.days.find((d) => d.day === body.dayNumber);

    if (!dayObj) {
      return NextResponse.json({ error: "Day not found" }, { status: 404 });
    }

    const popularSeed = findPopularCitySeed(body.trip.destination);
    const existingNorms = new Set(
      body.trip.days.flatMap((d) =>
        d.stops.map((s) => s.title.toLowerCase().replace(/[\s()（）\-·&]/g, ""))
      )
    );

    const popularIndoorPool: RealLandmark[] = (popularSeed?.spots || [])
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
        const alreadyUsed = Array.from(existingNorms).some(
          (ex) => ex === norm || ex.includes(norm) || norm.includes(ex)
        );
        return !alreadyUsed && isCategoryIndoorFriendly(lm.category, lm.title);
      });

    const profile =
      popularIndoorPool.length >= 3
        ? null
        : await discoverRealCityProfile(body.trip.destination, lang);

    // Filter to real indoor-friendly attractions (museums, cathedrals, palaces, galleries, markets)
    const wikiIndoorPool = (profile?.landmarks || []).filter((lm) => {
      const norm = lm.title.toLowerCase().replace(/[\s()（）\-·&]/g, "");
      const alreadyUsed = Array.from(existingNorms).some(
        (ex) => ex === norm || ex.includes(norm) || norm.includes(ex)
      );
      return (
        !alreadyUsed &&
        isCategoryIndoorFriendly(lm.category, lm.title) &&
        !popularIndoorPool.some((p) => {
          const pNorm = p.title.toLowerCase().replace(/[\s()（）\-·&]/g, "");
          return pNorm === norm || pNorm.includes(norm) || norm.includes(pNorm);
        })
      );
    });

    const indoorPool = [...popularIndoorPool, ...wikiIndoorPool];
    const cityName = popularSeed?.name[lang] || profile?.name || body.trip.destination;

    const usedInSwap = new Set<string>();
    const replacements: Array<{ from: string; to: string }> = [];

    const updatedStops: TripStop[] = await Promise.all(
      dayObj.stops.map(async (stop) => {
        if (!isStopOutdoorExposed(stop)) return stop;

        // Pick the closest famous indoor attraction
        const available = indoorPool
          .filter((lm) => !usedInSwap.has(lm.title))
          .map((lm) => ({
            lm,
            dist: haversineKm(stop.lat, stop.lng, lm.lat, lm.lng),
          }))
          .sort((a, b) => a.dist * 10 - a.lm.score * 0.4 - (b.dist * 10 - b.lm.score * 0.4));

        const best = available[0]?.lm;
        if (!best) return stop;

        usedInSwap.add(best.title);
        replacements.push({ from: stop.title, to: best.title });
        const photoUrl =
          best.imageUrl ||
          (best.landmarkQuery ? (await resolveRealLandmarkPhoto(best.landmarkQuery, "en")) || "" : "");

        return {
          id: `rain-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: stop.time,
          duration: formatDurationLabel(best.durationMinutes, lang),
          title: best.title,
          subtitle: best.subtitle,
          category: best.category,
          neighborhood: cityName,
          description: best.description,
          photoTip:
            best.photoTip ||
            (lang === "en"
              ? "Rainy-day indoor pick: capture the interior architecture and exhibition halls comfortably out of the rain."
              : lang === "de"
              ? "Regen-Tipp (Indoor): Fotografiere die beeindruckende Innenarchitektur ganz entspannt im Trockenen."
              : "雨天室内优选：避开风雨舒适参观，适合拍摄宏伟室内中庭与展厅光影。"),
          tags:
            lang === "en"
              ? ["Rainy-Day Indoor", "Dry & Classic"]
              : lang === "de"
              ? ["Regen-Modus", "Indoor-Klassiker"]
              : ["雨天室内替换", "避雨经典"],
          estimatedCost: best.estimatedCost ?? (best.category === "museum" ? 90 : 60),
          lat: best.lat,
          lng: best.lng,
          address: `${cityName} · ${best.title}`,
          imageUrl: photoUrl,
          landmarkQuery: best.landmarkQuery,
        };
      })
    );

    return NextResponse.json({
      updatedStops,
      replacedCount: replacements.length,
      replacements,
    });
  } catch (error) {
    console.error("[POST /api/rainy-mode]", error);
    return NextResponse.json({ error: "Failed to build rainy-day indoor plan" }, { status: 500 });
  }
}
