import { addDaysToDateStr, parseHHMMToMinutes } from "@/lib/weather-intel";
import { Lang, TripPlan } from "@/types/trip";

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsLocalDateTime(dateStr: string, totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 55, Math.round(totalMinutes)));
  const h = String(Math.floor(clamped / 60)).padStart(2, "0");
  const m = String(clamped % 60).padStart(2, "0");
  return `${dateStr.replace(/-/g, "")}T${h}${m}00`;
}

function parseDurationMinutes(durationStr: string): number {
  const numMatch = durationStr.match(/(\d+(?:[.,]\d+)?)/);
  const val = numMatch ? Number(numMatch[1].replace(",", ".")) : 1.5;
  const isMin = /分|min|m$/i.test(durationStr) && !/小时|std|h/i.test(durationStr);
  return Math.max(30, Math.min(300, isMin ? Math.round(val) : Math.round(val * 60)));
}

/**
 * Generates an RFC 5545 compliant iCalendar (.ics) file for Apple Calendar, Google Calendar, and Outlook.
 * Includes exact stop times, GPS coordinates, addresses, photo tips, personal booking codes, and 20-min reminders.
 */
export function formatTripAsIcs(trip: TripPlan, lang: Lang): string {
  const baseDate =
    trip.startDate && /^\d{4}-\d{2}-\d{2}$/.test(trip.startDate)
      ? trip.startDate
      : addDaysToDateStr(new Date().toISOString().slice(0, 10), 1);

  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Roamance Travel Studio//Find your way, make it yours.//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`Roamance · ${trip.title}`)}`,
  ];

  trip.days.forEach((dayObj) => {
    const eventDate = addDaysToDateStr(baseDate, dayObj.day - 1);

    // Optional intercity rail/flight transfer event for multi-city trips
    if (dayObj.intercityTransfer) {
      const tr = dayObj.intercityTransfer;
      const summary =
        lang === "zh"
          ? `🚄 跨城衔接：${tr.fromCity} → ${tr.toCity}`
          : lang === "de"
          ? `🚄 Transfer: ${tr.fromCity} → ${tr.toCity}`
          : `🚄 Transfer: ${tr.fromCity} → ${tr.toCity}`;
      lines.push(
        "BEGIN:VEVENT",
        `UID:roamance-transfer-${trip.id}-d${dayObj.day}@roamance.travel`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${formatIcsLocalDateTime(eventDate, 8 * 60)}`,
        `DTEND:${formatIcsLocalDateTime(eventDate, 9 * 60 + 30)}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `DESCRIPTION:${escapeIcsText(`${tr.durationLabel} · ${tr.distanceKm} km\n${tr.tip}`)}`,
        "END:VEVENT"
      );
    }

    dayObj.stops.forEach((stop, sIdx) => {
      const startMin = parseHHMMToMinutes(stop.time) ?? 9 * 60 + sIdx * 120;
      const durMin = parseDurationMinutes(stop.duration);
      const endMin = Math.min(23 * 60 + 45, startMin + durMin);

      const descParts = [
        stop.description,
        stop.photoTip ? `📷 ${stop.photoTip}` : "",
        stop.personalNote
          ? `${lang === "zh" ? "📝 预约/备忘" : lang === "de" ? "📝 Notiz" : "📝 Booking/Note"}: ${stop.personalNote}`
          : "",
        `🗺️ https://maps.apple.com/?ll=${stop.lat},${stop.lng}&q=${encodeURIComponent(stop.title)}`,
      ].filter(Boolean);

      lines.push(
        "BEGIN:VEVENT",
        `UID:roamance-${trip.id}-d${dayObj.day}-s${sIdx + 1}@roamance.travel`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${formatIcsLocalDateTime(eventDate, startMin)}`,
        `DTEND:${formatIcsLocalDateTime(eventDate, endMin)}`,
        `SUMMARY:${escapeIcsText(`${stop.title} · Roamance`)}`,
        `LOCATION:${escapeIcsText(stop.address || `${dayObj.cityName || trip.destination} · ${stop.title}`)}`,
        `GEO:${stop.lat.toFixed(5)};${stop.lng.toFixed(5)}`,
        `DESCRIPTION:${escapeIcsText(descParts.join("\n\n"))}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT20M",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeIcsText(stop.title)}`,
        "END:VALARM",
        "END:VEVENT"
      );
    });
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadTripIcs(trip: TripPlan, lang: Lang): void {
  const content = formatTripAsIcs(trip, lang);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Roamance-${trip.destination}-${trip.daysCount}D.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
