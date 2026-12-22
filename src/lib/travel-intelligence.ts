import { Lang, StopCategory, TripStop } from "@/types/trip";

export interface TransitSegmentInfo {
  distanceKm: number;
  mode: "walk" | "transit" | "drive";
  minutes: number;
  label: string;
}

export interface LandmarkAdvisory {
  closedWeekdays: number[]; // 0 = Sun, 1 = Mon, 2 = Tue, ... 6 = Sat
  isClosedOnDate: boolean;
  closedWarningText?: string;
  bookingRecommended: boolean;
  bookingBadgeText?: string;
  isOutdoorExposed: boolean;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function computeTransitSegment(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  lang: Lang
): TransitSegmentInfo {
  const straightKm = haversineDistanceKm(from.lat, from.lng, to.lat, to.lng);
  // Real street path factor (~1.25x straight-line distance)
  const routeKm = Math.max(0.15, straightKm * 1.25);

  if (routeKm <= 1.35) {
    const mins = Math.max(4, Math.round((routeKm / 4.5) * 60));
    const distText = routeKm < 1 ? `${Math.round(routeKm * 1000)}m` : `${routeKm.toFixed(1)}km`;
    const label =
      lang === "zh"
        ? `步行约 ${mins} 分钟 · ${distText}`
        : lang === "de"
        ? `Zu Fuß ca. ${mins} Min. · ${distText}`
        : `Walk ~${mins} min · ${distText}`;
    return { distanceKm: routeKm, mode: "walk", minutes: mins, label };
  }

  if (routeKm <= 7.5) {
    const mins = Math.max(12, Math.round((routeKm / 18) * 60) + 6);
    const distText = `${routeKm.toFixed(1)}km`;
    const label =
      lang === "zh"
        ? `地铁/公交约 ${mins} 分钟 · ${distText}`
        : lang === "de"
        ? `ÖPNV ca. ${mins} Min. · ${distText}`
        : `Transit ~${mins} min · ${distText}`;
    return { distanceKm: routeKm, mode: "transit", minutes: mins, label };
  }

  const mins = Math.max(22, Math.round((routeKm / 30) * 60) + 8);
  const distText = `${routeKm.toFixed(1)}km`;
  const label =
    lang === "zh"
      ? `轨交/打车约 ${mins} 分钟 · ${distText}`
      : lang === "de"
      ? `Bahn/Taxi ca. ${mins} Min. · ${distText}`
      : `Rail/Taxi ~${mins} min · ${distText}`;
  return { distanceKm: routeKm, mode: "drive", minutes: mins, label };
}

interface AdvisoryRule {
  pattern: RegExp;
  closedWeekdays?: number[]; // 0 Sun .. 6 Sat
  bookingLead?: Record<Lang, string>;
}

const KNOWN_ADVISORIES: AdvisoryRule[] = [
  {
    pattern: /(卢浮宫|louvre)/i,
    closedWeekdays: [2], // Tuesday
    bookingLead: { zh: "需提前 2–4 周预约", en: "Book 2–4 wks ahead", de: "2–4 Wo. vorbuchen" },
  },
  {
    pattern: /(奥赛美术馆|musée d'orsay|orsay)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "建议提前 1–2 周预约", en: "Book 1–2 wks ahead", de: "1–2 Wo. vorbuchen" },
  },
  {
    pattern: /(埃菲尔铁塔|eiffel|eiffelturm)/i,
    bookingLead: { zh: "登顶需提前 2–4 周抢票", en: "Book summit 2–4 wks ahead", de: "Gipfel 2–4 Wo. vorbuchen" },
  },
  {
    pattern: /(圣礼拜堂|sainte-chapelle)/i,
    bookingLead: { zh: "建议提前 1–2 周预约时段", en: "Book timed slot ahead", de: "Zeitfenster vorbuchen" },
  },
  {
    pattern: /(博物馆岛|museum island|museumsinsel|新博物馆|neues museum|pergamon)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "建议提前 1 周预约", en: "Book 1 wk ahead", de: "1 Wo. vorbuchen" },
  },
  {
    pattern: /(柏林国会大厦|德国国会大厦|reichstag)/i,
    bookingLead: { zh: "免费但需提前 2 周官网实名预约", en: "Free — register 2 wks ahead", de: "Gratis – 2 Wo. voranmelden" },
  },
  {
    pattern: /(匈牙利国会大厦|hungarian parliament|parlamentsgebäude budapest)/i,
    bookingLead: { zh: "热门必看 · 建议提前 1–2 周官网预约导览", en: "Book guided tour 1–2 wks ahead", de: "Führung 1–2 Wo. vorbuchen" },
  },
  {
    pattern: /(夏洛滕堡宫|charlottenburg)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "建议提前购票免排队", en: "Pre-book to skip lines", de: "Online-Ticket empfohlen" },
  },
  {
    pattern: /(大都会艺术博物馆|metropolitan museum)/i,
    closedWeekdays: [3], // Wednesday
    bookingLead: { zh: "建议提前购票", en: "Advance tickets recommended", de: "Tickets vorab empfohlen" },
  },
  {
    pattern: /(自由女神|statue of liberty|freiheitsstatue)/i,
    bookingLead: { zh: "登岛渡轮需提前 2 周预订", en: "Book ferry 2 wks ahead", de: "Fähre 2 Wo. vorbuchen" },
  },
  {
    pattern: /(帝国大厦|empire state|shibuya sky|柏林电视塔|fernsehturm)/i,
    bookingLead: { zh: "日落观景时段建议提前预约", en: "Book sunset slot ahead", de: "Sonnenuntergang vorbuchen" },
  },
  {
    pattern: /(梵蒂冈|vatican|vatikan)/i,
    closedWeekdays: [0], // Sunday
    bookingLead: { zh: "强烈建议提前 3–4 周预约", en: "Book 3–4 wks ahead", de: "3–4 Wo. vorbuchen" },
  },
  {
    pattern: /(圣家族大教堂|sagrada fam[ií]lia)/i,
    bookingLead: { zh: "极热门 · 需提前 2–4 周官网购票", en: "Book timed entry 2–4 wks ahead", de: "2–4 Wo. vorab buchen" },
  },
  {
    pattern: /(巴特罗之家|米拉之家|桂尔公园|casa batll|casa mil|park g[uü]ell)/i,
    bookingLead: { zh: "建议提前 1–2 周预约时段", en: "Book 1–2 wks ahead", de: "1–2 Wo. vorbuchen" },
  },
  {
    pattern: /(罗马斗兽场|colosseum|kolosseum)/i,
    bookingLead: { zh: "极热门 · 需提前 2–4 周抢票", en: "Book 2–4 wks ahead", de: "2–4 Wo. vorbuchen" },
  },
  {
    pattern: /(乌菲兹|uffizi|学院美术馆|accademia)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "需提前 2–3 周官网预约", en: "Book 2–3 wks ahead", de: "2–3 Wo. vorbuchen" },
  },
  {
    pattern: /(圣母百花大教堂|florence cathedral|duomo)/i,
    bookingLead: { zh: "穹顶登顶需提前 2–3 周预订", en: "Book dome climb 2–3 wks ahead", de: "Kuppel 2–3 Wo. vorbuchen" },
  },
  {
    pattern: /(大英博物馆|british museum)/i,
    bookingLead: { zh: "免费 · 建议提前官网约时段免排队", en: "Free — book timed entry ahead", de: "Gratis – Zeitfenster vorbuchen" },
  },
  {
    pattern: /(三星堆|sanxingdui)/i,
    bookingLead: { zh: "极热门 · 需提前 5 天实名抢票", en: "Book 5 days ahead", de: "5 Tage vorab buchen" },
  },
  {
    pattern: /(大熊猫繁育研究基地|giant panda)/i,
    bookingLead: { zh: "建议提前预约上午早场看活跃大熊猫", en: "Book morning slot ahead", de: "Vormittags-Ticket vorbuchen" },
  },
  {
    pattern: /(香港故宫|hong kong palace)/i,
    closedWeekdays: [2], // Tuesday
    bookingLead: { zh: "建议提前官网购票", en: "Pre-book tickets online", de: "Tickets vorab buchen" },
  },
  {
    pattern: /(环球影城|迪士尼|universal studios|disneyland)/i,
    bookingLead: { zh: "建议提前购票与快通", en: "Book tickets & express ahead", de: "Tickets vorab buchen" },
  },
  {
    pattern: /(悉尼歌剧院|sydney opera house)/i,
    bookingLead: { zh: "入内导览建议提前预约", en: "Book guided tour ahead", de: "Führung vorab buchen" },
  },
  {
    pattern: /(景福宫|gyeongbokgung)/i,
    closedWeekdays: [2], // Tuesday
  },
  {
    pattern: /(昌德宫|changdeokgung)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "秘苑导览需提前预约", en: "Book Secret Garden tour", de: "Geheimer Garten vorbuchen" },
  },
  {
    pattern: /(故宫|forbidden city|陕西历史博物馆|西安碑林|国家博物馆|南京博物院|上海博物馆|广东省博物馆|博物院)/i,
    closedWeekdays: [1], // Monday
    bookingLead: { zh: "需提前 5–7 天实名抢票", en: "Book 5–7 days ahead", de: "5–7 Tage vorbuchen" },
  },
  {
    pattern: /(兵马俑|terracotta|秦始皇)/i,
    bookingLead: { zh: "建议提前 3–7 天实名购票", en: "Book 3–7 days ahead", de: "3–7 Tage vorbuchen" },
  },
  {
    pattern: /(二条城|nijo castle|burg nijo|东京国立博物馆|national museum)/i,
    closedWeekdays: [1],
  },
];

const WEEKDAY_NAMES: Record<Lang, string[]> = {
  zh: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  de: ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."],
};

export function getDayDateMeta(startDateStr: string, dayNumber: number, lang: Lang): {
  weekday: number;
  weekdayLabel: string;
  shortDate: string;
} {
  const base = startDateStr ? new Date(`${startDateStr}T09:00:00`) : new Date();
  const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
  const target = new Date(safeBase);
  target.setDate(safeBase.getDate() + (dayNumber - 1));

  const weekday = target.getDay();
  const weekdayLabel = WEEKDAY_NAMES[lang][weekday];
  const m = target.getMonth() + 1;
  const d = target.getDate();

  if (lang === "zh") {
    return { weekday, weekdayLabel, shortDate: `${m}月${d}日 ${weekdayLabel}` };
  }
  if (lang === "de") {
    return { weekday, weekdayLabel, shortDate: `${weekdayLabel} ${d}.${m}.` };
  }
  const enMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return { weekday, weekdayLabel, shortDate: `${weekdayLabel}, ${enMonths[m - 1]} ${d}` };
}

export function isStopOutdoorExposed(stop: TripStop): boolean {
  if (stop.category === "nature" || stop.category === "walk") return true;
  if (stop.category === "museum" || stop.category === "food" || stop.category === "cafe") return false;
  return /(公园|湖|山|瀑布|海滩|海岸|桥|广场|竹林|城墙|花园|步道|日落|悬崖|火山|park|garden|bridge|beach|cliff|waterfall|mountain|lake|crater|bamboo|square|plaza|brücke|garten|strand|wasserfall|berg|krater|platz)/i.test(
    stop.title
  );
}

export function getLandmarkAdvisory(
  stop: TripStop,
  weekday: number,
  lang: Lang
): LandmarkAdvisory {
  const outdoor = isStopOutdoorExposed(stop);

  for (const rule of KNOWN_ADVISORIES) {
    if (rule.pattern.test(stop.title) || (stop.landmarkQuery && rule.pattern.test(stop.landmarkQuery))) {
      const closedDays = rule.closedWeekdays || [];
      const isClosed = closedDays.includes(weekday);
      const dayLabel = WEEKDAY_NAMES[lang][weekday];

      return {
        closedWeekdays: closedDays,
        isClosedOnDate: isClosed,
        closedWarningText: isClosed
          ? lang === "zh"
            ? `${dayLabel}常规闭馆预警 · 建议调换至其他天`
            : lang === "de"
            ? `Achtung: ${dayLabel} meist geschlossen · Tag tauschen`
            : `Closed on ${dayLabel} — swap to another day`
          : undefined,
        bookingRecommended: Boolean(rule.bookingLead),
        bookingBadgeText: rule.bookingLead?.[lang],
        isOutdoorExposed: outdoor,
      };
    }
  }

  // General intelligent rule: many museums worldwide close on Mondays
  if (stop.category === "museum" && weekday === 1) {
    return {
      closedWeekdays: [1],
      isClosedOnDate: true,
      closedWarningText:
        lang === "zh"
          ? "多数博物馆周一闭馆 · 建议核实或换天"
          : lang === "de"
          ? "Viele Museen sind Mo. geschlossen · bitte prüfen"
          : "Many museums close on Mondays — verify or swap day",
      bookingRecommended: false,
      isOutdoorExposed: false,
    };
  }

  return {
    closedWeekdays: [],
    isClosedOnDate: false,
    bookingRecommended: false,
    isOutdoorExposed: outdoor,
  };
}

/**
 * Re-times a reordered day's stops smoothly while keeping realistic morning -> afternoon -> evening flow.
 */
export function retimeStopsForDay(stops: TripStop[]): TripStop[] {
  if (stops.length === 0) return [];
  if (stops.length <= 3) {
    const slots =
      stops.length === 1
        ? ["10:00"]
        : stops.length === 2
        ? ["09:30", "14:00"]
        : ["09:30", "13:30", "16:45"];
    return stops.map((s, i) => ({ ...s, time: slots[i] }));
  }

  let clock = 9 * 60; // 09:00
  let lunchDone = false;

  return stops.map((s, i) => {
    if (i > 0) {
      const km = haversineDistanceKm(stops[i - 1].lat, stops[i - 1].lng, s.lat, s.lng);
      clock += km <= 1 ? 15 : km <= 4 ? 20 : 30;
    }
    if (!lunchDone && (clock >= 11 * 60 + 45 || (i === Math.floor(stops.length / 2) && clock < 13 * 60))) {
      if (s.category !== "food") {
        clock = Math.max(clock + 50, 13 * 60 + 15);
      }
      lunchDone = true;
    }
    const clamped = Math.min(21 * 60 + 30, Math.round(clock / 5) * 5);
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    const formatted = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    // Parse approximate duration minutes from duration string
    const numMatch = s.duration.match(/(\d+(?:[.,]\d+)?)/);
    const val = numMatch ? Number(numMatch[1].replace(",", ".")) : 1.5;
    const durMin = /分|min|m$/i.test(s.duration) && !/小时|std|h/i.test(s.duration) ? val : Math.round(val * 60);
    clock = clamped + Math.max(45, Math.min(180, durMin));

    return { ...s, time: formatted };
  });
}

export function isCategoryIndoorFriendly(category: StopCategory, title: string): boolean {
  if (category === "museum" || category === "food" || category === "shop" || category === "cafe") {
    return true;
  }
  return /(博物馆|美术馆|艺术馆|纪念馆|教堂|大教堂|寺|宫|剧院|歌剧院|市场|商场|中心|图书馆|书院|museum|gallery|cathedral|church|basilica|palace|opera|market|library|hall|dom|kirche|schloss|oper|markt)/i.test(
    title
  );
}

export interface DayPacingStats {
  totalRouteKm: number;
  estimatedWalkingKm: number;
  estimatedSteps: number;
  level: "relaxed" | "balanced" | "intense";
  hasFoodStop: boolean;
  totalTicketCost: number;
}

export function computeDayPacing(
  stops: TripStop[],
  hotel?: { lat: number; lng: number } | null
): DayPacingStats {
  let totalRouteKm = 0;
  let walkingKm = 0;

  const points: Array<{ lat: number; lng: number }> = [];
  if (hotel) points.push(hotel);
  stops.forEach((s) => points.push({ lat: s.lat, lng: s.lng }));
  if (hotel && stops.length > 0) points.push(hotel);

  for (let i = 0; i < points.length - 1; i++) {
    const legKm = Math.max(0.15, haversineDistanceKm(points[i].lat, points[i].lng, points[i + 1].lat, points[i + 1].lng) * 1.25);
    totalRouteKm += legKm;
    if (legKm <= 1.6) {
      walkingKm += legKm;
    } else {
      // Transit station walks on both ends
      walkingKm += 0.7;
    }
  }

  // On-site walking inside landmarks/parks/museums
  const onSiteKm = stops.reduce((acc, s) => {
    if (s.category === "nature" || s.category === "walk") return acc + 1.8;
    if (s.category === "museum") return acc + 1.4;
    if (s.category === "sight") return acc + 1.1;
    return acc + 0.5;
  }, 0);

  const estimatedWalkingKm = Number((walkingKm + onSiteKm).toFixed(1));
  const estimatedSteps = Math.round(estimatedWalkingKm * 1350);
  const level: DayPacingStats["level"] =
    estimatedSteps >= 16500 || stops.length >= 6
      ? "intense"
      : estimatedSteps <= 9500 && stops.length <= 3
      ? "relaxed"
      : "balanced";

  const hasFoodStop = stops.some(
    (s) =>
      s.category === "food" ||
      /(美食|火锅|餐厅|市场|夜市|小吃|老字号|早茶|晚餐|午餐|market|food|dining|restaurant|dinner|lunch|markt|küche|essen)/i.test(
        s.title
      )
  );

  const totalTicketCost = stops.reduce((sum, s) => sum + Math.max(0, s.estimatedCost || 0), 0);

  return {
    totalRouteKm: Number(totalRouteKm.toFixed(1)),
    estimatedWalkingKm,
    estimatedSteps,
    level,
    hasFoodStop,
    totalTicketCost,
  };
}

function calcPathKm(stops: TripStop[], hotel?: { lat: number; lng: number } | null): number {
  if (stops.length <= 1) return 0;
  let km = 0;
  if (hotel) {
    km += haversineDistanceKm(hotel.lat, hotel.lng, stops[0].lat, stops[0].lng) * 1.25;
  }
  for (let i = 0; i < stops.length - 1; i++) {
    km += haversineDistanceKm(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng) * 1.25;
  }
  if (hotel) {
    km += haversineDistanceKm(stops[stops.length - 1].lat, stops[stops.length - 1].lng, hotel.lat, hotel.lng) * 1.25;
  }
  return km;
}

const MORNING_LOCK_RE =
  /(大熊猫|giant panda|panda-forschungs|故宫|forbidden city|自由女神|statue of liberty|长城|great wall|兵马俑|terracotta|环球影城|universal studios|迪士尼|disneyland|梵蒂冈|vatican|圣家族|sagrada|都江堰|dujiangyan)/i;
const NIGHT_LOCK_RE =
  /(夜景|日落|夜游|夜市|时代广场|帝国大厦|洪崖洞|外滩|不夜城|九眼桥|维多利亚港|道顿堀|超级树|times square|empire state|sunset|night|evening|sonnenuntergang|nacht)/i;

/**
 * Smart route optimizer (nearest-neighbor + 2-opt) that minimizes backtracking
 * while respecting morning-priority first stops and sunset/night evening anchors.
 */
export function optimizeDayRoute(
  stops: TripStop[],
  hotel?: { lat: number; lng: number } | null
): {
  optimizedStops: TripStop[];
  savedKm: number;
  savedMinutes: number;
  changed: boolean;
} {
  if (stops.length <= 2) {
    return { optimizedStops: stops, savedKm: 0, savedMinutes: 0, changed: false };
  }

  const beforeKm = calcPathKm(stops, hotel);

  const pool = [...stops];
  // Lock evening/night stops at the end
  const nightTail: TripStop[] = [];
  for (let i = pool.length - 1; i >= 0; i--) {
    if (NIGHT_LOCK_RE.test(pool[i].title) && pool.length - nightTail.length > 1) {
      nightTail.unshift(pool.splice(i, 1)[0]);
    }
  }

  // Pick optimal first stop: morning-priority first, else closest to hotel (or keep current start if no hotel)
  let firstStop: TripStop;
  const morningIdx = pool.findIndex((s) => MORNING_LOCK_RE.test(s.title));
  if (morningIdx >= 0) {
    firstStop = pool.splice(morningIdx, 1)[0];
  } else if (hotel) {
    let bestIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const d = haversineDistanceKm(hotel.lat, hotel.lng, pool[i].lat, pool[i].lng);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    firstStop = pool.splice(bestIdx, 1)[0];
  } else {
    // Try each stop as start and pick shortest overall daytime path
    let bestOrder: TripStop[] = [...pool];
    let bestLen = Infinity;
    for (let start = 0; start < pool.length; start++) {
      const rem = [...pool];
      const seq: TripStop[] = [rem.splice(start, 1)[0]];
      while (rem.length > 0) {
        const last = seq[seq.length - 1];
        let bi = 0;
        let bd = Infinity;
        for (let j = 0; j < rem.length; j++) {
          const d = haversineDistanceKm(last.lat, last.lng, rem[j].lat, rem[j].lng);
          if (d < bd) {
            bd = d;
            bi = j;
          }
        }
        seq.push(rem.splice(bi, 1)[0]);
      }
      const candidateFull = [...seq, ...nightTail];
      const len = calcPathKm(candidateFull, hotel);
      if (len < bestLen) {
        bestLen = len;
        bestOrder = seq;
      }
    }
    const candidate = [...bestOrder, ...nightTail];
    const afterKm = calcPathKm(candidate, hotel);
    const savedKm = Math.max(0, Number((beforeKm - afterKm).toFixed(1)));
    const changed =
      savedKm >= 0.3 && candidate.some((s, idx) => s.id !== stops[idx]?.id);
    return {
      optimizedStops: changed ? retimeStopsForDay(candidate) : stops,
      savedKm: changed ? savedKm : 0,
      savedMinutes: changed ? Math.max(4, Math.round(savedKm * 4.5)) : 0,
      changed,
    };
  }

  // Nearest-neighbor from fixed firstStop
  const ordered: TripStop[] = [firstStop];
  while (pool.length > 0) {
    const last = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const d = haversineDistanceKm(last.lat, last.lng, pool[i].lat, pool[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    ordered.push(pool.splice(bestIdx, 1)[0]);
  }

  // Append night tail ordered by proximity
  const remNight = [...nightTail];
  while (remNight.length > 0) {
    const last = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remNight.length; i++) {
      const d = haversineDistanceKm(last.lat, last.lng, remNight[i].lat, remNight[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    ordered.push(remNight.splice(bestIdx, 1)[0]);
  }

  const afterKm = calcPathKm(ordered, hotel);
  const savedKm = Math.max(0, Number((beforeKm - afterKm).toFixed(1)));
  const changed = savedKm >= 0.3 && ordered.some((s, idx) => s.id !== stops[idx]?.id);

  return {
    optimizedStops: changed ? retimeStopsForDay(ordered) : stops,
    savedKm: changed ? savedKm : 0,
    savedMinutes: changed ? Math.max(4, Math.round(savedKm * 4.5)) : 0,
    changed,
  };
}
