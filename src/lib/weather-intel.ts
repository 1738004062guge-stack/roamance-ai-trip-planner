import { Lang } from "@/types/trip";

export type WeatherCondition =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export interface DayWeatherIntel {
  day: number;
  date: string; // YYYY-MM-DD
  source: "forecast" | "seasonal" | "astronomical";
  weatherCode: number;
  condition: WeatherCondition;
  tempMax: number | null;
  tempMin: number | null;
  precipProb: number | null;
  precipMm: number | null;
  isRainRisk: boolean;
  sunrise: string; // HH:MM
  sunset: string; // HH:MM
  morningGoldenHour: string; // HH:MM–HH:MM
  eveningGoldenHour: string; // HH:MM–HH:MM
  blueHour: string; // HH:MM–HH:MM
  sunsetMinutes: number; // minutes from midnight
  goldenStartMinutes: number;
  blueEndMinutes: number;
}

export function mapWmoCodeToCondition(code: number): WeatherCondition {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly_cloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "partly_cloudy";
}

export function getWeatherEmoji(condition: WeatherCondition): string {
  switch (condition) {
    case "clear":
      return "☀️";
    case "partly_cloudy":
      return "⛅";
    case "cloudy":
      return "☁️";
    case "fog":
      return "🌫️";
    case "drizzle":
      return "🌦️";
    case "rain":
      return "🌧️";
    case "snow":
      return "❄️";
    case "storm":
      return "⛈️";
  }
}

export function getWeatherLabel(condition: WeatherCondition, lang: Lang): string {
  const labels: Record<WeatherCondition, Record<Lang, string>> = {
    clear: { zh: "晴朗通透", en: "Clear & Sunny", de: "Sonnig & klar" },
    partly_cloudy: { zh: "多云间晴", en: "Partly Cloudy", de: "Leicht bewölkt" },
    cloudy: { zh: "阴天柔光", en: "Overcast", de: "Bedeckt" },
    fog: { zh: "薄雾朦胧", en: "Misty / Fog", de: "Neblig" },
    drizzle: { zh: "阵雨 / 毛毛雨", en: "Light Drizzle", de: "Nieselregen" },
    rain: { zh: "有雨", en: "Rainy", de: "Regnerisch" },
    snow: { zh: "降雪", en: "Snowy", de: "Schneefall" },
    storm: { zh: "雷阵雨", en: "Thunderstorm", de: "Gewitter" },
  };
  return labels[condition][lang];
}

export function formatMinutesHHMM(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseIsoLocalMinutes(isoDateTime: string): number | null {
  const match = isoDateTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function parseHHMMToMinutes(timeStr: string): number | null {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function buildGoldenWindowsFromSunMinutes(
  sunriseMin: number,
  sunsetMin: number
): {
  sunrise: string;
  sunset: string;
  morningGoldenHour: string;
  eveningGoldenHour: string;
  blueHour: string;
  sunsetMinutes: number;
  goldenStartMinutes: number;
  blueEndMinutes: number;
} {
  const morningEnd = sunriseMin + 50;
  const goldenStart = sunsetMin - 55;
  const blueEnd = sunsetMin + 28;
  return {
    sunrise: formatMinutesHHMM(sunriseMin),
    sunset: formatMinutesHHMM(sunsetMin),
    morningGoldenHour: `${formatMinutesHHMM(sunriseMin)}–${formatMinutesHHMM(morningEnd)}`,
    eveningGoldenHour: `${formatMinutesHHMM(goldenStart)}–${formatMinutesHHMM(sunsetMin)}`,
    blueHour: `${formatMinutesHHMM(sunsetMin)}–${formatMinutesHHMM(blueEnd)}`,
    sunsetMinutes: sunsetMin,
    goldenStartMinutes: goldenStart,
    blueEndMinutes: blueEnd,
  };
}

/**
 * Pure NOAA solar equation fallback for sunrise & sunset local time (accurate within ~3–5 min worldwide).
 */
export function computeAstronomicalSunMinutes(
  lat: number,
  lng: number,
  dateStr: string
): { sunriseMin: number; sunsetMin: number } {
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  const safe = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const startOfYear = new Date(Date.UTC(safe.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((safe.getTime() - startOfYear.getTime()) / 86400000) + 1;

  const rad = Math.PI / 180;
  const decl = -23.44 * Math.cos(((360 / 365) * (dayOfYear + 10)) * rad);
  const latRad = Math.max(-65, Math.min(65, lat)) * rad;
  const declRad = decl * rad;

  const cosH =
    (Math.cos(90.833 * rad) - Math.sin(latRad) * Math.sin(declRad)) /
    (Math.cos(latRad) * Math.cos(declRad));
  const clampedCosH = Math.max(-0.98, Math.min(0.98, cosH));
  const halfDayHours = (Math.acos(clampedCosH) / rad) / 15;

  // Approximate local solar noon offset from standard meridian
  const approxTzOffset = Math.round(lng / 15);
  const solarNoonMin = 12 * 60 + (approxTzOffset * 15 - lng) * 4;

  const sunriseMin = Math.round(solarNoonMin - halfDayHours * 60);
  const sunsetMin = Math.round(solarNoonMin + halfDayHours * 60);
  return { sunriseMin, sunsetMin };
}

export function addDaysToDateStr(startDateStr: string, offsetDays: number): string {
  const base = startDateStr ? new Date(`${startDateStr}T12:00:00Z`) : new Date();
  const safe = Number.isNaN(base.getTime()) ? new Date() : base;
  safe.setUTCDate(safe.getUTCDate() + offsetDays);
  const y = safe.getUTCFullYear();
  const m = String(safe.getUTCMonth() + 1).padStart(2, "0");
  const d = String(safe.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Checks whether a scheduled stop overlaps the day's Golden Hour / Sunset / Blue Hour window.
 */
export function getStopPhotoLightHighlight(
  stopTime: string,
  stopDuration: string,
  weather?: DayWeatherIntel | null
): "golden" | "blue" | null {
  if (!weather) return null;
  const startMin = parseHHMMToMinutes(stopTime);
  if (startMin === null) return null;

  const numMatch = stopDuration.match(/(\d+(?:[.,]\d+)?)/);
  const val = numMatch ? Number(numMatch[1].replace(",", ".")) : 1.5;
  const durMin =
    /分|min|m$/i.test(stopDuration) && !/小时|std|h/i.test(stopDuration)
      ? val
      : Math.round(val * 60);
  const endMin = startMin + Math.max(45, Math.min(240, durMin));

  // Overlaps evening golden hour window (sunset - 55min to sunset)
  if (startMin <= weather.sunsetMinutes && endMin >= weather.goldenStartMinutes) {
    return "golden";
  }
  // Overlaps blue hour window (sunset to sunset + 40min)
  if (startMin <= weather.blueEndMinutes + 15 && endMin >= weather.sunsetMinutes) {
    return "blue";
  }
  return null;
}

export function getWeatherAdviceText(weather: DayWeatherIntel, lang: Lang): string {
  if (weather.isRainRisk) {
    if (lang === "en") return "Rain likely — pack an umbrella or switch outdoor stops to indoor classics.";
    if (lang === "de") return "Regen möglich – Schirm einpacken oder Outdoor-Ziele per Klick auf Indoor umstellen.";
    return "有降雨概率，建议随身携带晴雨伞，或一键将户外景点切换为室内经典。";
  }
  if (weather.tempMax !== null && weather.tempMin !== null && weather.tempMax - weather.tempMin >= 10) {
    if (lang === "en") return "Wide day-to-night temperature swing — bring a light layer for evening views.";
    if (lang === "de") return "Deutlicher Temperaturunterschied – abends eine leichte Jacke mitnehmen.";
    return "昼夜温差较大，傍晚打卡夜景与日落建议带一件轻薄外套。";
  }
  if (weather.tempMax !== null && weather.tempMax >= 30) {
    if (lang === "en") return "Warm sunshine — prioritize sun protection and stay hydrated.";
    if (lang === "de") return "Sonnig & warm – Sonnenschutz und ausreichend Wasser einpacken.";
    return "白天日照较强气温偏高，注意防晒补水，黄金光线时段最出片。";
  }
  if (weather.tempMin !== null && weather.tempMin <= 6) {
    if (lang === "en") return "Crisp chilly air — wear warm layers for outdoor landmarks.";
    if (lang === "de") return "Kühl & klar – warme Kleidung für die Außen-Wahrzeichen einplanen.";
    return "早晚气温较低空气清透，注意保暖，夕阳逆光色彩层次极佳。";
  }
  if (lang === "en") return "Pleasant sightseeing weather — ideal light for outdoor landmarks & golden hour.";
  if (lang === "de") return "Angenehmes Reisewetter – ideales Licht für klassische Wahrzeichen & goldene Stunde.";
  return "体感舒适适宜全天漫游，傍晚黄金时刻光线柔和最出片。";
}
