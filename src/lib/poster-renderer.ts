import { CurrencyCode, formatMoney } from "@/lib/currency";
import { Lang, TripPlan } from "@/types/trip";

export type PosterFormat = "long" | "polaroid";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  let current = "";
  const chars = Array.from(text);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = current + ch;
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current.trim());
      current = ch;
      if (lines.length >= maxLines - 1) {
        let rest = chars.slice(i).join("");
        while (rest.length > 1 && ctx.measureText(`${rest}…`).width > maxWidth) {
          rest = rest.slice(0, -1);
        }
        lines.push(`${rest.trim()}${rest.length < chars.length - i ? "…" : ""}`);
        return lines;
      }
    } else {
      current = next;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

function loadSafeCanvasImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const resolvedSrc = src.startsWith("https://upload.wikimedia.org") || src.startsWith("https://commons.wikimedia.org")
    ? `/api/image-proxy?url=${encodeURIComponent(src)}`
    : src;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = resolvedSrc;
  });
}

function drawCoverImageCropped(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Pure Canvas high-DPI editorial poster renderer for Xiaohongshu / Instagram / WeChat Moments.
 * Renders a crisp 1080px-wide magazine long poster or 1080x1350 Polaroid cover card with zero CORS taint.
 */
export async function renderTripPosterDataUrl(
  trip: TripPlan,
  lang: Lang,
  currency: CurrencyCode,
  format: PosterFormat = "long"
): Promise<string> {
  const W = 1080;
  const visibleDays = format === "polaroid" ? trip.days.slice(0, 3) : trip.days;
  const maxStopsPerDay = format === "polaroid" ? 3 : 5;

  // Dynamically compute height for the long magazine poster so every day fits cleanly
  let H = 1350;
  if (format === "long") {
    const headerBlock = 720;
    const daysHeight = visibleDays.reduce((sum, d) => {
      const stopCount = Math.min(d.stops.length, maxStopsPerDay);
      return sum + 115 + stopCount * 76 + 34;
    }, 0);
    H = Math.max(1480, headerBlock + daysHeight + 130);
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  // 1. Warm Editorial Alabaster Background
  ctx.fillStyle = "#FAF7F2";
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative paper frame border
  ctx.strokeStyle = "#E6DDD0";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 40);
  ctx.stroke();

  // 2. Top Brand Masthead
  ctx.fillStyle = "#1C1917";
  ctx.font = '600 42px Georgia, "Times New Roman", serif';
  ctx.fillText("Roamance", 76, 108);
  const brandW = ctx.measureText("Roamance").width;

  ctx.fillStyle = "#8C8378";
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText("Find your way, make it yours.", 76 + brandW + 20, 106);

  // Top-right edition badge
  const badgeText = `${trip.daysCount}${lang === "zh" ? "日漫游志" : lang === "de" ? " TAGE" : " DAYS"} · ${formatMoney(trip.totalBudget, currency)}`;
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  const badgeW = ctx.measureText(badgeText).width + 44;
  ctx.fillStyle = "#1C1917";
  drawRoundedRect(ctx, W - 76 - badgeW, 72, badgeW, 46, 23);
  ctx.fill();
  ctx.fillStyle = "#FAF7F2";
  ctx.fillText(badgeText, W - 76 - badgeW + 22, 102);

  // 3. Cover Hero Photo Card
  const heroX = 72;
  const heroY = 144;
  const heroW = W - 144;
  const heroH = format === "polaroid" ? 500 : 460;

  ctx.save();
  drawRoundedRect(ctx, heroX, heroY, heroW, heroH, 32);
  ctx.clip();

  const coverImg = await loadSafeCanvasImage(trip.coverImage);
  if (coverImg) {
    drawCoverImageCropped(ctx, coverImg, heroX, heroY, heroW, heroH);
  } else {
    const grad = ctx.createLinearGradient(heroX, heroY, heroX + heroW, heroY + heroH);
    grad.addColorStop(0, "#3A312A");
    grad.addColorStop(1, "#C86D51");
    ctx.fillStyle = grad;
    ctx.fillRect(heroX, heroY, heroW, heroH);
  }

  // Editorial bottom scrim gradient
  const scrim = ctx.createLinearGradient(0, heroY + heroH * 0.35, 0, heroY + heroH);
  scrim.addColorStop(0, "rgba(28,25,23,0.05)");
  scrim.addColorStop(0.6, "rgba(28,25,23,0.52)");
  scrim.addColorStop(1, "rgba(28,25,23,0.88)");
  ctx.fillStyle = scrim;
  ctx.fillRect(heroX, heroY, heroW, heroH);

  // Cover overlays: Eyebrow + City Title + Meta
  ctx.fillStyle = "#F1B8A5";
  ctx.font = '600 20px Georgia, "Times New Roman", serif';
  ctx.fillText(trip.englishTitle.toUpperCase(), heroX + 40, heroY + heroH - 138);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 46px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif';
  const titleLines = wrapTextLines(ctx, trip.title, heroW - 80, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, heroX + 40, heroY + heroH - 82 + i * 52);
  });

  // Top-left location chip on cover
  const locChip = `📍 ${trip.destination}${trip.country ? ` · ${trip.country}` : ""}`;
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const locW = ctx.measureText(locChip).width + 36;
  ctx.fillStyle = "rgba(250,247,242,0.92)";
  drawRoundedRect(ctx, heroX + 28, heroY + 28, locW, 44, 22);
  ctx.fill();
  ctx.fillStyle = "#1C1917";
  ctx.fillText(locChip, heroX + 46, heroY + 58);

  ctx.restore();

  // 4. Meta Strip below hero
  let cursorY = heroY + heroH + 34;
  const metaParts = [
    trip.startDate ? `📅 ${trip.startDate}` : null,
    `👥 ${trip.travelers}`,
    trip.hotel ? `🏨 ${trip.hotel.name}` : null,
    `💰 ${formatMoney(trip.totalBudget, currency)}`,
  ].filter(Boolean) as string[];

  ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  let chipX = 72;
  for (const part of metaParts.slice(0, 3)) {
    const cw = Math.min(310, ctx.measureText(part).width + 32);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E6DDD0";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, chipX, cursorY, cw, 44, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#57514A";
    const clipped = wrapTextLines(ctx, part, cw - 28, 1)[0] || part;
    ctx.fillText(clipped, chipX + 16, cursorY + 29);
    chipX += cw + 14;
  }

  cursorY += 74;

  // 5. Day-by-Day Editorial Itinerary Cards
  for (const day of visibleDays) {
    const dayStops = day.stops.slice(0, maxStopsPerDay);
    const cardH = format === "polaroid" ? 176 : 112 + dayStops.length * 76;

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#EAE3D8";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 72, cursorY, W - 144, cardH, 28);
    ctx.fill();
    ctx.stroke();

    // Day Pill Badge
    const dayBadge =
      lang === "zh" ? `DAY 0${day.day} · 第 ${day.day} 天` : lang === "de" ? `TAG 0${day.day}` : `DAY 0${day.day}`;
    ctx.fillStyle = "#C86D51";
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    const dbW = ctx.measureText(dayBadge).width + 30;
    drawRoundedRect(ctx, 102, cursorY + 26, dbW, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(dayBadge, 117, cursorY + 52);

    // Day Theme Title
    ctx.fillStyle = "#1C1917";
    ctx.font = '700 25px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const themeLine = wrapTextLines(ctx, day.theme, W - 220 - dbW, 1)[0] || day.theme;
    ctx.fillText(themeLine, 102 + dbW + 18, cursorY + 54);

    if (format === "polaroid") {
      // Compact arrow-joined stop trail for Polaroid cover
      const trail = day.stops.map((s) => `${s.time} ${s.title}`).join("  →  ");
      ctx.fillStyle = "#57514A";
      ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      const lines = wrapTextLines(ctx, trail, W - 204, 2);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 102, cursorY + 106 + idx * 36);
      });
    } else {
      // Detailed numbered timeline rows for Long Magazine Poster
      let rowY = cursorY + 94;
      dayStops.forEach((stop, sIdx) => {
        // Numbered circle
        ctx.fillStyle = sIdx === dayStops.length - 1 ? "#C86D51" : "#1C1917";
        ctx.beginPath();
        ctx.arc(120, rowY + 22, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = '700 17px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(String(sIdx + 1).padStart(2, "0"), 110, rowY + 28);

        // Time
        ctx.fillStyle = "#C86D51";
        ctx.font = '700 21px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(stop.time, 154, rowY + 29);

        // Stop Title
        ctx.fillStyle = "#1C1917";
        ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        const stopName = wrapTextLines(ctx, stop.title, W - 470, 1)[0] || stop.title;
        ctx.fillText(stopName, 236, rowY + 29);

        // Duration + Cost right-aligned
        const metaRight = `${stop.duration}${stop.estimatedCost > 0 ? ` · ${formatMoney(stop.estimatedCost, currency)}` : ""}`;
        ctx.fillStyle = "#8C8378";
        ctx.font = '500 19px ui-monospace, SFMono-Regular, Menlo, monospace';
        const rw = ctx.measureText(metaRight).width;
        ctx.fillText(metaRight, W - 102 - rw, rowY + 28);

        // Divider line between stops
        if (sIdx < dayStops.length - 1) {
          ctx.strokeStyle = "#F2ECE3";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(154, rowY + 58);
          ctx.lineTo(W - 102, rowY + 58);
          ctx.stroke();
        }
        rowY += 76;
      });
    }

    cursorY += cardH + 24;
  }

  // 6. Editorial Footer Signature
  ctx.fillStyle = "#9A9186";
  ctx.font = '500 20px Georgia, "Times New Roman", serif';
  ctx.fillText(
    "Curated with Roamance  ·  Find your way, make it yours.",
    76,
    H - 64
  );

  const hashTag = `#Roamance  #${trip.destination}`;
  ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const hw = ctx.measureText(hashTag).width;
  ctx.fillStyle = "#C86D51";
  ctx.fillText(hashTag, W - 76 - hw, H - 64);

  return canvas.toDataURL("image/png");
}
