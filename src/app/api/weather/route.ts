import { NextRequest, NextResponse } from "next/server";
import {
  addDaysToDateStr,
  buildGoldenWindowsFromSunMinutes,
  computeAstronomicalSunMinutes,
  DayWeatherIntel,
  mapWmoCodeToCondition,
  parseIsoLocalMinutes,
} from "@/lib/weather-intel";

interface OpenMeteoDailyResponse {
  daily?: {
    time?: string[];
    weather_code?: Array<number | null>;
    temperature_2m_max?: Array<number | null>;
    temperature_2m_min?: Array<number | null>;
    precipitation_probability_max?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
    sunrise?: string[];
    sunset?: string[];
  };
}

const weatherCache = new Map<string, { ts: number; data: DayWeatherIntel[] }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

function shiftDateBackYears(dateStr: string, years = 1): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setUTCFullYear(d.getUTCFullYear() - years);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildAstronomicalFallback(
  lat: number,
  lng: number,
  startDate: string,
  daysCount: number
): DayWeatherIntel[] {
  return Array.from({ length: daysCount }, (_, idx) => {
    const date = addDaysToDateStr(startDate, idx);
    const { sunriseMin, sunsetMin } = computeAstronomicalSunMinutes(lat, lng, date);
    const sun = buildGoldenWindowsFromSunMinutes(sunriseMin, sunsetMin);
    return {
      day: idx + 1,
      date,
      source: "astronomical",
      weatherCode: 1,
      condition: "partly_cloudy",
      tempMax: null,
      tempMin: null,
      precipProb: null,
      precipMm: null,
      isRainRisk: false,
      ...sun,
    };
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const startDateParam = searchParams.get("startDate") || "";
  const daysCount = Math.min(7, Math.max(1, Number(searchParams.get("days")) || 3));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(startDateParam) ? startDateParam : todayStr;
  const endDate = addDaysToDateStr(startDate, daysCount - 1);

  const cacheKey = `${lat.toFixed(2)}:${lng.toFixed(2)}:${startDate}:${daysCount}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(
      { days: cached.data },
      { headers: { "Cache-Control": "public, max-age=1800" } }
    );
  }

  // Check whether requested window falls within Open-Meteo's live 16-day forecast window
  const nowUtc = new Date(`${todayStr}T12:00:00Z`).getTime();
  const startUtc = new Date(`${startDate}T12:00:00Z`).getTime();
  const endUtc = new Date(`${endDate}T12:00:00Z`).getTime();
  const daysAheadStart = Math.round((startUtc - nowUtc) / 86400000);
  const daysAheadEnd = Math.round((endUtc - nowUtc) / 86400000);

  const useLiveForecast = daysAheadStart >= -1 && daysAheadEnd <= 15;

  try {
    let url = "";
    let source: "forecast" | "seasonal" = "forecast";

    if (useLiveForecast) {
      url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(
        4
      )}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset&timezone=auto&start_date=${startDate}&end_date=${endDate}`;
      source = "forecast";
    } else {
      // For far-future dates, fetch exact same calendar dates from 1 year ago for realistic seasonal weather + exact local sunrise/sunset!
      const refStart = daysAheadEnd > 15 ? shiftDateBackYears(startDate, 1) : startDate;
      const refEnd = daysAheadEnd > 15 ? shiftDateBackYears(endDate, 1) : endDate;
      url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(
        4
      )}&longitude=${lng.toFixed(
        4
      )}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset&timezone=auto&start_date=${refStart}&end_date=${refEnd}`;
      source = "seasonal";
    }

    let res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4500),
    });

    // Resilient fallback if date range is slightly outside Open-Meteo's live forecast window
    if (!res.ok && useLiveForecast) {
      const liveFallbackUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
        4
      )}&longitude=${lng.toFixed(
        4
      )}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset&timezone=auto&forecast_days=${daysCount}`;
      res = await fetch(liveFallbackUrl, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(4500),
      });
      source = "forecast";
    } else if (!res.ok) {
      // Safe archived seasonal year (e.g., 2024 same month/day)
      const safeStart = `2024-${startDate.slice(5)}`;
      const safeEnd = addDaysToDateStr(safeStart, daysCount - 1);
      const archiveFallbackUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(
        4
      )}&longitude=${lng.toFixed(
        4
      )}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset&timezone=auto&start_date=${safeStart}&end_date=${safeEnd}`;
      res = await fetch(archiveFallbackUrl, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(4500),
      });
      source = "seasonal";
    }

    if (!res.ok) {
      const fallback = buildAstronomicalFallback(lat, lng, startDate, daysCount);
      return NextResponse.json({ days: fallback });
    }

    const json = (await res.json()) as OpenMeteoDailyResponse;
    const times = json.daily?.time || [];
    if (times.length === 0) {
      const fallback = buildAstronomicalFallback(lat, lng, startDate, daysCount);
      return NextResponse.json({ days: fallback });
    }

    const days: DayWeatherIntel[] = Array.from({ length: daysCount }, (_, idx) => {
      const actualDate = addDaysToDateStr(startDate, idx);
      const code = Number(json.daily?.weather_code?.[idx] ?? 1);
      const condition = mapWmoCodeToCondition(code);
      const rawMax = json.daily?.temperature_2m_max?.[idx];
      const rawMin = json.daily?.temperature_2m_min?.[idx];
      const rawProb = json.daily?.precipitation_probability_max?.[idx];
      const rawMm = json.daily?.precipitation_sum?.[idx];

      const tempMax = typeof rawMax === "number" ? Math.round(rawMax) : null;
      const tempMin = typeof rawMin === "number" ? Math.round(rawMin) : null;
      const precipMm = typeof rawMm === "number" ? Number(rawMm.toFixed(1)) : null;
      const precipProb =
        typeof rawProb === "number"
          ? Math.round(rawProb)
          : precipMm !== null
          ? precipMm >= 4
            ? 75
            : precipMm >= 1
            ? 50
            : precipMm > 0
            ? 25
            : 10
          : null;

      const isRainRisk =
        (precipProb !== null && precipProb >= 45) ||
        (precipMm !== null && precipMm >= 1.5) ||
        condition === "drizzle" ||
        condition === "rain" ||
        condition === "storm" ||
        condition === "snow";

      const parsedSunrise = json.daily?.sunrise?.[idx]
        ? parseIsoLocalMinutes(json.daily.sunrise[idx])
        : null;
      const parsedSunset = json.daily?.sunset?.[idx]
        ? parseIsoLocalMinutes(json.daily.sunset[idx])
        : null;

      const astro = computeAstronomicalSunMinutes(lat, lng, actualDate);
      const sun = buildGoldenWindowsFromSunMinutes(
        parsedSunrise ?? astro.sunriseMin,
        parsedSunset ?? astro.sunsetMin
      );

      return {
        day: idx + 1,
        date: actualDate,
        source,
        weatherCode: code,
        condition,
        tempMax,
        tempMin,
        precipProb,
        precipMm,
        isRainRisk,
        ...sun,
      };
    });

    weatherCache.set(cacheKey, { ts: Date.now(), data: days });
    return NextResponse.json(
      { days },
      { headers: { "Cache-Control": "public, max-age=1800" } }
    );
  } catch (err) {
    console.warn("[GET /api/weather] fallback to astronomical:", err);
    const fallback = buildAstronomicalFallback(lat, lng, startDate, daysCount);
    return NextResponse.json({ days: fallback });
  }
}
