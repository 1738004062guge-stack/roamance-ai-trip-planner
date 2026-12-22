import { Lang, StopCategory } from "@/types/trip";

export interface RealLandmark {
  title: string;
  subtitle: string;
  description: string;
  category: StopCategory;
  lat: number;
  lng: number;
  imageUrl: string;
  landmarkQuery: string;
  durationMinutes: number;
  monthlyViews: number;
  isNightHighlight: boolean;
  score: number;
  photoTip?: string;
  estimatedCost?: number;
}

export interface RealCityProfile {
  name: string;
  canonicalName: string;
  country: string;
  lat: number;
  lng: number;
  coverImage: string;
  summary: string;
  landmarks: RealLandmark[];
}

const WIKI_HEADERS = {
  "User-Agent": "RoamanceTravelApp/1.0 (https://roamance.travel; contact@roamance.travel)",
  Accept: "application/json",
};

function wikiVariantParam(wikiLang: Lang): string {
  return wikiLang === "zh" ? "&variant=zh-cn" : "";
}

export function isAuthenticPhotoUrl(url?: string | null): url is string {
  if (!url || !url.startsWith("http")) return false;
  const lower = url.toLowerCase();
  if (lower.endsWith(".svg") || lower.includes(".svg/")) return false;
  const badPatterns = [
    "flag_of",
    "coat_of_arms",
    "wappen",
    "escudo",
    "blason",
    "seal_of",
    "emblem_of",
    "logo",
    "locator_map",
    "location_map",
    "_map.",
    "_map_",
    "karte",
    "plan_de",
    "diagram",
    "blank_",
    "commons-logo",
    "icon_",
    "pictogram",
    "sign_",
    "portrait",
    "signature",
    "stadtplan",
    "lageplan",
    "aktie",
    "certificate",
    "offizierskreuz",
    "orden_",
    "medal",
  ];
  return !badPatterns.some((p) => lower.includes(p));
}

function upgradeWikiThumbSize(url: string): string {
  return url.replace(/\/\d+px-/, "/960px-");
}

function cleanCityDisplayName(raw: string): string {
  // Nominatim sometimes returns "纽约;紐約" or "Paris / Île-de-France" — keep the primary Simplified/native part
  const firstSegment = raw.split(/[;；/]/)[0].trim();
  return firstSegment
    .replace(/(市|地区|自治州|盟|县|特区)$/, "")
    .trim();
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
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

export function estimateVisitDurationMinutes(
  title: string,
  extract: string,
  category: StopCategory
): number {
  const combined = `${title} ${extract.slice(0, 200)}`.toLowerCase();

  if (
    /(博物院|大都会艺术博物馆|现代艺术博物馆|国家博物馆|历史博物馆|自然历史博物馆|兵马俑|故宫|凡尔赛|卢浮宫|大英博物馆|博物馆岛|迪士尼|环球影城|大唐芙蓉园|中央公园|风景区|国家公园|动物园|植物园|自由女神像)/.test(
      title
    ) ||
    /\b(louvre|british museum|metropolitan museum|moma|vatican|versailles|museum island|museumsinsel|national museum|natural history|national park|central park|statue of liberty|terracotta|zoo|botanical garden|botanischer garten|schloss|palace|residenz)\b/i.test(
      combined
    )
  ) {
    return 120;
  }

  if (
    /(桥|城门|钟楼|鼓楼|广场|喷泉|许愿池|雕像|纪念碑|牌坊|老街|步行街|检查站|凯旋门|华尔街|第五大道|百老汇|门$)/.test(
      title
    ) ||
    /\b(bridge|brücke|gate|tor\b|square|platz|plaza|fountain|brunnen|memorial|mahnmal|monument|denkmal|checkpoint|arch|street|straße|avenue|broadway|alley|gasse|way|weg|philosophenweg|karlstor|kornmarkt|marktplatz|crossing|wall street|times square)\b/i.test(
      title.toLowerCase()
    )
  ) {
    return 60;
  }

  if (category === "museum") return 105;
  if (category === "nature") return 90;
  if (category === "food") return 75;
  return 90;
}

export function isEveningOrSunsetIcon(title: string, extract: string): boolean {
  const text = `${title} ${extract.slice(0, 180)}`.toLowerCase();
  return /(时代广场|帝国大厦|洛克菲勒|观景台|电视塔|东京塔|晴空塔|南山塔|首尔塔|不夜城|钟楼|百老汇|红磨坊|布鲁克林大桥|彩虹大桥|外滩|洪崖洞|times square|empire state|rockefeller|observatory|skyline|broadway|tv tower|fernsehturm|tower bridge|brooklyn bridge|moulin rouge|night market|夜市|夜景)/i.test(
    text
  );
}

export function formatDurationLabel(minutes: number, lang: Lang): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (lang === "zh") {
    if (h === 0) return `${m}分钟`;
    if (m === 0) return `${h}小时`;
    return `${h}.5小时`;
  }
  if (lang === "de") {
    if (h === 0) return `${m} Min.`;
    if (m === 0) return `${h} Std.`;
    return `${h},5 Std.`;
  }
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}.5h`;
}

function isNonTouristEntity(title: string, extract: string): boolean {
  const titleLower = title.toLowerCase();
  const introLower = extract.slice(0, 260).toLowerCase();

  const isIconicStation = /(grand central|中央车站|东京站|st pancras|antwerpen-centraal)/i.test(
    title
  );

  const rejectTitlePatterns = [
    /^(list of|liste |category:|kategorie:|template:|file:|portal:|index of|history of|geschichte |geography of|economy of|demographics|timeline of|culture of|climate of|wappen|flagge|architecture of|tourism in)/i,
    /^\d+\s+(west|east|north|south|fifth|sixth|madison|park|lexington|broadway|wall)/i,
    /^[东西南北]?\d+街\d+号|大道\d+号|人寿保险大厦|每日新闻大楼|利华大楼/,
    /(列表|目录|行政区划|历史沿革|人物|市长|大学|学院|中学|小学|幼儿园|医院|机场|高速公路|铁路|地铁站|地铁线|号线|公交|足球俱乐部|体育场|体育馆|公司|集团|银行|大使馆|领事馆|地震|战役|条约|选举|广播电台|电视台|研究所|研究院|实验室|中心医院|人民政府|党委|街道办事处|写字楼|办公楼|法院|邮局|公寓|镇|乡|区)$/,
    /(schule|gymnasium|friedhof|klinikum|krankenhaus|hallenbad|anatomie|forschungszentrum|verkehrsbetriebe|straßenbahn|amtsgericht|landgericht|finanzamt|postamt)/i,
    /\b(metro station|subway station|bahnhof|hauptbahnhof|flughafen|airport|football club|f\.c\.|fc|sv|tsv|university|universität|hochschule|school|college|hospital|clinic|research center|research centre|institute|institut|laboratory|labor|municipality|borough|electoral|census|battle of|treaty of|mayor of|diocese|archdiocese|bistum|radio station|television|airline|highway|autobahn|bundesstraße|gmbh|ag|bank|sparkasse|verlag|zeitung|polizei|gefängnis|prison|kraftwerk|power plant|stadium|arena|courthouse|post office|office building|apartment building|condominium|insurance building|municipal building)\b/i,
  ];
  if (!isIconicStation && rejectTitlePatterns.some((re) => re.test(title))) return true;
  if (!isIconicStation && /(railway station|train station|火车站|高铁站|车站)$/i.test(title)) {
    return true;
  }

  const rejectIntroPatterns = [
    /\b(was a|is a|born \d{4}|politician|footballer|actor|actress|singer|research institute|cancer research|medical center|forschungsinstitut|forschungszentrum|krebsforschungszentrum|universitätsklinikum|aktien|aktiengesellschaft|verkehrsbetriebe|verkehrsunternehmen|straßenbahn|unternehmen|fußballverein|eisenbahnstrecke|bundesautobahn|stadtteil von|stadtbezirk|ortsteil|gemeinde im|is a borough of|is a neighborhood in|office skyscraper|commercial office building|residential skyscraper|courthouse in)\b/i,
    /(企业家|政治家|演员|歌手|足球运动员|出生于|逝世于|是一所位于|公立大学|私立大学|研究机构|科研机构|三级甲等医院|地铁车站|铁路车站|市辖区|行政区|街道办事处|公交公司|交通公司|商住两用|写字楼|办公大楼)/,
  ];
  if (rejectIntroPatterns.some((re) => re.test(introLower))) return true;

  if (
    /\b(borough|stadtteil|bezirk)\b/i.test(titleLower) &&
    !/\b(old town|altstadt|historic)\b/i.test(titleLower)
  ) {
    return true;
  }

  return false;
}

function classifyAndScoreLandmark(
  title: string,
  extract: string,
  coreCity: string,
  monthlyViews: number,
  distanceKm?: number,
  fromCuratedSource = false
): { score: number; category: StopCategory } {
  const titleClean = title.trim();
  const titleLower = titleClean.toLowerCase();
  const cityLower = coreCity.toLowerCase();

  if (
    titleLower === cityLower ||
    titleLower === `${cityLower}市` ||
    titleLower === `${cityLower} city`
  ) {
    return { score: -100, category: "sight" };
  }
  if (isNonTouristEntity(titleClean, extract)) {
    return { score: -100, category: "sight" };
  }

  const titleWithoutCity = titleClean.replace(
    new RegExp(coreCity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
    " "
  );
  const textForClassify = `${titleWithoutCity} ${extract.slice(0, 260)}`;
  const lowerWithoutCity = titleWithoutCity.toLowerCase();
  const lowerExtract = extract.slice(0, 280).toLowerCase();

  let score = fromCuratedSource ? 35 : 0;
  let category: StopCategory = "sight";

  const isHeritageOrIconTitle =
    /(宫|殿|城墙|古城|古镇|城堡|大教堂|教堂|修道院|寺|庙|塔|陵|祠|钟楼|鼓楼|牌坊|遗址|石窟|故居|王宫|皇宫|凯旋门|广场|古桥|大桥|桥|炮台|书院|园林|名胜|碑林|兵马俑|大雁塔|小雁塔|回民街|芙蓉园|城门|阁|楼|观|坛|府|院|清真寺|古街|大厦|自由女神|女神像|中心|总部|纪念馆|纪念碑|剧院|歌剧院|摩天|大道|百老汇|华尔街|中央车站|时代广场|洛克菲勒|帝国大厦|世贸)/.test(
      titleWithoutCity
    ) ||
    /\b(castle|palace|cathedral|basilica|abbey|temple|shrine|pagoda|citadel|fortress|monument|memorial|arch|gate|tower|bell tower|old town|fountain|amphitheatre|acropolis|pyramid|wall|ruins|plaza|square|times square|bridge|opera|theatre|theater|clock tower|landmark|chapel|church|city hall|town hall|funicular|bergbahn|karzer|statue|building|skyscraper|center|centre|broadway|fifth avenue|wall street|grand central|observatory|headquarters|empire state|rockefeller)\b/i.test(
      lowerWithoutCity
    ) ||
    /(schloss|burg\b|dom\b|kathedrale|kirche|kloster|abtei|turm|tor\b|altstadt|denkmal|rathaus|brücke|platz|palais|oper\b|festung|ruine|residenz|brunnen|bergbahn|philosophenweg|karlstor|heiliggeist|jesuitenkirche|studentenkarzer|thingstätte|haus zum ritter|kornmarkt|marktplatz|freiheitsstatue|wolkenkratzer)/i.test(
      lowerWithoutCity
    );

  const isMuseumTitle =
    /(博物馆|美术馆|艺术馆|纪念馆|博物院|画廊|陈列馆)/.test(titleWithoutCity) ||
    /\b(museum|art gallery|gallery|kunsthalle|pinakothek|sammlung|gemäldegalerie|treasury|schatzkammer|moma|guggenheim)\b/i.test(
      lowerWithoutCity
    );

  const isNatureTitle =
    /(湖|山|公园|植物园|海滩|海岸|峡谷|瀑布|岛|湿地|森林|温泉|风景区|花园|风景名胜区|池|动物园|高线)/.test(
      titleWithoutCity
    ) ||
    /\b(national park|botanical garden|gardens|garden|lake|mountain|peak|hill|beach|cliff|waterfall|island|bay|harbour|harbor|promenade|park|high line|garten|schlosspark|see|insel|wasserfall|strand|königstuhl|gipfel|weg|zoo|tiergarten)\b/i.test(
      lowerWithoutCity
    );

  const isWalkOrFoodTitle =
    /(老街|步行街|夜市|市场|巷|胡同|坊|美食街|回民街|商业街|不夜城|大道|华尔街|第五大道|唐人街|苏豪)/.test(
      titleWithoutCity
    ) ||
    /\b(market|bazaar|markt|marktplatz|alley|boulevard|promenade|hauptstraße|gasse|avenue|chinatown|soho|quarter)\b/i.test(
      lowerWithoutCity
    );

  if (isHeritageOrIconTitle) {
    score += 48;
    category = "sight";
  }
  if (isMuseumTitle) {
    score += 50;
    category = "museum";
  }
  if (isNatureTitle) {
    score += 40;
    if (!isHeritageOrIconTitle && !isMuseumTitle) category = "nature";
  }
  if (isWalkOrFoodTitle) {
    score += 36;
    if (/(市场|夜市|美食|回民街|market|bazaar|markt)/i.test(titleWithoutCity)) {
      category = "food";
    } else if (!isHeritageOrIconTitle && !isMuseumTitle) {
      category = "walk";
    }
  }

  const hasTourismSignalInIntro =
    /(著名|知名|标志性|地标|旅游|景点|全国重点文物保护单位|5a|世界文化遗产|世界遗产|风景名胜|古建筑|历史建筑|摩天大楼|十字路口|商业中心|艺术博物馆)/.test(
      textForClassify
    ) ||
    /\b(famous|iconic|landmark|tourist attraction|tourist destination|historic|unesco|world heritage|skyscraper|observation deck|major commercial intersection|entertainment hub|built in|century|castle|palace|cathedral|temple|museum|monument|berühmt|wahrzeichen|sehenswürdigkeit|weltkulturerbe|kulturdenkmal|barock|gotisch|renaissance|ausflugsziel|wolkenkratzer)\b/i.test(
      lowerExtract
    );

  if (score === 0 && !hasTourismSignalInIntro) {
    return { score: -50, category: "sight" };
  }

  if (hasTourismSignalInIntro) score += 20;
  if (/(世界文化遗产|世界遗产|5a|全国重点文物保护单位|unesco|world heritage|weltkulturerbe|wahrzeichen)/i.test(extract)) {
    score += 22;
  }
  // Boost unmistakable tourist consensus hubs (old towns, waterfront promenades, observatories, cable cars, iconic squares)
  if (
    /(观景台|缆车|古城|老街|古镇|步行街|夜市|滨海|海滨|天际线|瀑布|大教堂|王宫|皇宫|故宫|博物院|广场|大桥|塔)/i.test(
      titleWithoutCity
    ) ||
    /\b(observatory|old town|altstadt|waterfront|promenade|cable car|funicular|cathedral|basilica|palace|castle|citadel|national museum|night market|botanical garden|theme park)\b/i.test(
      lowerWithoutCity
    )
  ) {
    score += 14;
  }

  // Strong Wikipedia fame signal: ensures globally famous tourist icons always outrank minor local buildings!
  if (monthlyViews > 0) {
    score += Math.min(135, Math.round(Math.log10(monthlyViews + 1) * 28));
  }

  if (distanceKm !== undefined) {
    if (distanceKm <= 10) score += 12;
    else if (distanceKm <= 22) score += 6;
    else if (distanceKm > 45) score -= 50;
  }

  return { score, category };
}

interface NominatimItem {
  lat: string;
  lon: string;
  name?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    country?: string;
  };
}

interface OpenMeteoGeoHit {
  name?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

async function geocodeViaOpenMeteo(
  query: string,
  lang: Lang
): Promise<{
  name: string;
  coreName: string;
  enName: string;
  country: string;
  lat: number;
  lng: number;
} | null> {
  try {
    const omLang = lang === "zh" ? "zh" : lang === "de" ? "de" : "en";
    const [localRes, enRes] = await Promise.all([
      fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query
        )}&count=3&language=${omLang}&format=json`,
        { headers: WIKI_HEADERS, signal: AbortSignal.timeout(7000) }
      ),
      omLang !== "en"
        ? fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
              query
            )}&count=1&language=en&format=json`,
            { headers: WIKI_HEADERS, signal: AbortSignal.timeout(7000) }
          )
        : Promise.resolve(null),
    ]);
    if (!localRes.ok) return null;
    const data = (await localRes.json()) as { results?: OpenMeteoGeoHit[] };
    const best = data.results?.[0];
    if (!best || typeof best.latitude !== "number" || typeof best.longitude !== "number") {
      return null;
    }
    const enData = enRes && enRes.ok ? ((await enRes.json()) as { results?: OpenMeteoGeoHit[] }) : null;
    const enBest = enData?.results?.[0];

    const coreName = cleanCityDisplayName(best.name || query) || cleanCityDisplayName(query);
    const enName = cleanCityDisplayName(enBest?.name || best.name || coreName);
    const country = (best.country || "").split(/[;；/]/)[0].trim();

    return {
      name: coreName,
      coreName,
      enName,
      country,
      lat: best.latitude,
      lng: best.longitude,
    };
  } catch {
    return null;
  }
}

async function geocodeViaWiki(
  query: string,
  lang: Lang
): Promise<{
  name: string;
  coreName: string;
  enName: string;
  country: string;
  lat: number;
  lng: number;
} | null> {
  try {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      query
    )}&redirects=1&prop=info|coordinates|langlinks&inprop=varianttitles&lllang=en&format=json&origin=*${wikiVariantParam(
      lang
    )}`;
    const res = await fetch(url, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(9000) });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          WikiPageItem & { langlinks?: Array<{ "*": string }> }
        >;
      };
    };
    const page = Object.values(data.query?.pages || {})[0];
    const coord = page?.coordinates?.[0];
    if (!page || page.pageid < 0 || !coord) return null;

    const coreName = cleanCityDisplayName(getConvertedTitle(page, lang)) || cleanCityDisplayName(query);
    const enName = cleanCityDisplayName(page.langlinks?.[0]?.["*"] || coreName);
    return {
      name: coreName,
      coreName,
      enName,
      country: "",
      lat: coord.lat,
      lng: coord.lon,
    };
  } catch {
    return null;
  }
}

async function geocodeCity(
  query: string,
  lang: Lang
): Promise<{
  name: string;
  coreName: string;
  enName: string;
  country: string;
  lat: number;
  lng: number;
} | null> {
  // 1. Fast & reliable Open-Meteo global geocoding first (zero 1 req/s rate limit!)
  const om = await geocodeViaOpenMeteo(query, lang);
  if (om) return om;

  // 2. Single Nominatim fallback (never fire 2 parallel Nominatim requests!)
  try {
    const acceptLang = lang === "zh" ? "zh-CN,zh,en" : lang === "de" ? "de,en" : "en";
    const localRes = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}&format=jsonv2&addressdetails=1&accept-language=${acceptLang}&limit=3`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(9000) }
    );
    if (localRes.ok) {
      const items = (await localRes.json()) as NominatimItem[];
      const best = Array.isArray(items) ? items[0] : undefined;
      if (best) {
        const lat = Number(best.lat);
        const lng = Number(best.lon);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          const rawName =
            best.name ||
            best.address?.city ||
            best.address?.town ||
            best.address?.municipality ||
            query;
          const coreName = cleanCityDisplayName(rawName) || cleanCityDisplayName(query);
          const country = (best.address?.country || "").split(/[;；/]/)[0].trim();
          return { name: coreName, coreName, enName: coreName, country, lat, lng };
        }
      }
    }
  } catch {
    // fall through to Wikipedia
  }

  // 3. Direct Wikipedia coordinates fallback
  return geocodeViaWiki(query, lang);
}

interface WikiPageItem {
  pageid: number;
  title: string;
  varianttitles?: Record<string, string>;
  extract?: string;
  thumbnail?: { source?: string };
  coordinates?: Array<{ lat: number; lon: number }>;
  pageviews?: Record<string, number | null>;
}

/**
 * Extracts the strictly converted Simplified Chinese (`zh-cn`) title when `wikiLang === "zh"`.
 * MediaWiki's `inprop=varianttitles` returns exact Simplified Chinese titles even when the
 * canonical database article title is Traditional Chinese (e.g. `時代廣場` -> `时代广场`, `中央公園` -> `中央公园`).
 */
function getConvertedTitle(page: WikiPageItem, wikiLang: Lang): string {
  if (wikiLang === "zh" && page.varianttitles?.["zh-cn"]) {
    return page.varianttitles["zh-cn"].trim();
  }
  return page.title.trim();
}

function sumPageviews(pv?: Record<string, number | null>): number {
  if (!pv) return 0;
  let total = 0;
  for (const val of Object.values(pv)) {
    if (typeof val === "number") total += val;
  }
  return total;
}

async function fetchWikiSummaryPhoto(
  title: string,
  wikiLang: Lang
): Promise<{ imageUrl: string | null; extract: string; title: string }> {
  try {
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      title
    )}&redirects=1&prop=info|pageimages|extracts&inprop=varianttitles&pithumbsize=960&piprop=thumbnail&exintro=1&explaintext=1&exsentences=2&format=json&origin=*${wikiVariantParam(
      wikiLang
    )}`;
    const res = await fetch(url, {
      headers: WIKI_HEADERS,
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return { imageUrl: null, extract: "", title };
    const data = (await res.json()) as {
      query?: { pages?: Record<string, WikiPageItem> };
    };
    const page = Object.values(data.query?.pages || {})[0];
    if (!page || page.pageid < 0) return { imageUrl: null, extract: "", title };
    const candidate = page.thumbnail?.source || null;
    return {
      imageUrl: isAuthenticPhotoUrl(candidate) ? upgradeWikiThumbSize(candidate) : null,
      extract: page.extract || "",
      title: getConvertedTitle(page, wikiLang),
    };
  } catch {
    return { imageUrl: null, extract: "", title };
  }
}

async function fetchCityArticleSightsTitles(
  cityTitle: string,
  wikiLang: Lang
): Promise<string[]> {
  try {
    const secRes = await fetch(
      `https://${wikiLang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
        cityTitle
      )}&prop=sections&redirects=1&format=json&origin=*${wikiVariantParam(wikiLang)}`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!secRes.ok) return [];
    const secData = (await secRes.json()) as {
      parse?: {
        title?: string;
        sections?: Array<{ index: string; line: string }>;
      };
    };
    const canonicalPage = secData.parse?.title || cityTitle;
    const sections = secData.parse?.sections || [];

    const sightSectionPattern =
      wikiLang === "zh"
        ? /(旅游|景点|名胜|古迹|博物馆|文化|地标|建筑|遗产|公园)/
        : wikiLang === "de"
        ? /(sehenswürdigkeiten|bauwerke|kultur|museen|parks|grünflächen|tourismus|wahrzeichen)/i
        : /(tourism|landmark|sights|attractions|architecture|museums|parks|culture|monuments|heritage)/i;

    const matchingIndices = sections
      .filter((s) => sightSectionPattern.test(s.line.replace(/<[^>]+>/g, "")))
      .slice(0, 2)
      .map((s) => s.index);

    if (matchingIndices.length === 0) return [];

    const linkLists = await Promise.all(
      matchingIndices.map(async (idx) => {
        try {
          const lRes = await fetch(
            `https://${wikiLang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
              canonicalPage
            )}&section=${idx}&prop=links&format=json&origin=*${wikiVariantParam(wikiLang)}`,
            { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
          );
          if (!lRes.ok) return [];
          const lData = (await lRes.json()) as {
            parse?: { links?: Array<{ ns: number; "*": string; exists?: string }> };
          };
          return (lData.parse?.links || [])
            .filter((l) => l.ns === 0 && l.exists !== undefined)
            .map((l) => l["*"]);
        } catch {
          return [];
        }
      })
    );

    return Array.from(new Set(linkLists.flat())).slice(0, 80);
  } catch {
    return [];
  }
}

/**
 * Discovers the canonical top tourist attractions for ANY global city via English Wikipedia:
 * 1. Resolves the exact Wikipedia title for `"Tourism in <City>"` / `"List of tourist attractions in <City>"`
 *    (handles "New York" -> "Tourism in New York City", "Washington" -> "Tourism in Washington, D.C.", etc.!)
 * 2. Runs direct English landmark searches for the city (catching Times Square, Statue of Liberty,
 *    Empire State Building, Met Museum, Central Park, Brooklyn Bridge, etc.)!
 */
async function fetchEnCanonicalTourismLinks(enCity: string): Promise<string[]> {
  const enCityVariants =
    enCity.toLowerCase() === "new york"
      ? ["New York City", "New York"]
      : [enCity];

  // Streamlined to 2 high-signal parallel calls so Wikimedia never rate-limits or aborts!
  const [tourismPageSearch, directLandmarkSearch] = await Promise.all([
    fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        `intitle:"Tourism in ${enCity}" OR intitle:"tourist attractions in ${enCity}"`
      )}&srlimit=2&format=json&origin=*`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { query?: { search?: Array<{ title: string }> } } | null) =>
        (d?.query?.search || []).map((s) => s.title)
      )
      .catch(() => [] as string[]),

    fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        `"${enCityVariants[0]}" (landmark OR "tourist attraction" OR museum OR castle OR palace OR cathedral OR bridge OR square OR monument)`
      )}&srlimit=30&format=json&origin=*`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { query?: { search?: Array<{ title: string }> } } | null) =>
        (d?.query?.search || []).map((s) => s.title)
      )
      .catch(() => [] as string[]),
  ]);

  const tourismPageLinks = await Promise.all(
    tourismPageSearch.slice(0, 1).map(async (pg) => {
      try {
        const res = await fetch(
          `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(
            pg
          )}&redirects=1&prop=links&format=json&origin=*`,
          { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
        );
        if (!res.ok) return [];
        const data = (await res.json()) as {
          parse?: { links?: Array<{ ns: number; "*": string; exists?: string }> };
        };
        return (data.parse?.links || [])
          .filter((l) => l.ns === 0 && l.exists !== undefined)
          .map((l) => l["*"]);
      } catch {
        return [];
      }
    })
  );

  const rawPool = Array.from(
    new Set([...directLandmarkSearch, ...tourismPageLinks.flat()])
  ).filter((t) => !isNonTouristEntity(t, ""));

  const landmarkLike = rawPool.filter((t) =>
    /(square|statue|empire|central park|park|museum|bridge|tower|palace|castle|cathedral|church|temple|shrine|memorial|monument|center|centre|building|hall|opera|theater|theatre|garden|island|avenue|broadway|street|market|plaza|gate|arch|wall|fort|citadel|zoo|aquarium|observatory|gallery|library|basilica|abbey|fountain|pier|harbor|harbour|beach|mountain|hill|lake|waterfall|terminal|parliament|bastion|baths|spa)/i.test(
      t
    )
  );

  return Array.from(new Set([...directLandmarkSearch, ...landmarkLike, ...rawPool])).slice(0, 60);
}

async function fetchCityAttractionsCategoryTitles(
  coreCity: string,
  wikiLang: Lang
): Promise<string[]> {
  const categoryNames =
    wikiLang === "zh"
      ? [
          `Category:${coreCity}旅游景点`,
          `Category:${coreCity}地标`,
          `Category:${coreCity}博物馆`,
          `Category:${coreCity}公园`,
          `Category:${coreCity}文物保护单位`,
        ]
      : wikiLang === "de"
      ? [
          `Kategorie:Sehenswürdigkeit in ${coreCity}`,
          `Kategorie:Bauwerk in ${coreCity}`,
          `Kategorie:Museum in ${coreCity}`,
          `Kategorie:Parkanlage in ${coreCity}`,
        ]
      : [
          `Category:Tourist attractions in ${coreCity}`,
          `Category:Landmarks in ${coreCity}`,
          `Category:Museums in ${coreCity}`,
          `Category:Parks in ${coreCity}`,
        ];

  const results = await Promise.all(
    categoryNames.map(async (cat) => {
      try {
        const res = await fetch(
          `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(
            cat
          )}&cmnamespace=0&cmlimit=35&format=json&origin=*${wikiVariantParam(wikiLang)}`,
          { headers: WIKI_HEADERS, signal: AbortSignal.timeout(4000) }
        );
        if (!res.ok) return [];
        const data = (await res.json()) as {
          query?: { categorymembers?: Array<{ title: string }> };
        };
        return (data.query?.categorymembers || []).map((m) => m.title);
      } catch {
        return [];
      }
    })
  );

  return Array.from(new Set(results.flat())).slice(0, 80);
}

/**
 * Hydrates Wikipedia pages in chunks of 18 with `info|coordinates|pageimages|extracts|pageviews`
 * plus `inprop=varianttitles&variant=zh-cn` so BOTH titles AND descriptions are 100% Simplified Chinese!
 */
async function hydrateWikiPagesByIds(pageIds: number[], wikiLang: Lang): Promise<WikiPageItem[]> {
  if (pageIds.length === 0) return [];
  const uniqueIds = Array.from(new Set(pageIds));
  const chunks: number[][] = [];
  for (let i = 0; i < uniqueIds.length; i += 18) {
    chunks.push(uniqueIds.slice(i, i + 18));
  }

  const batchResults = await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&pageids=${chunk.join(
          "|"
        )}&prop=info|coordinates|pageimages|extracts|pageviews&inprop=varianttitles&pvipdays=30&pithumbsize=900&piprop=thumbnail&exintro=1&explaintext=1&exsentences=3&exlimit=max&format=json&origin=*${wikiVariantParam(
          wikiLang
        )}`;
        const res = await fetch(url, {
          headers: WIKI_HEADERS,
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) return [];
        const data = (await res.json()) as {
          query?: { pages?: Record<string, WikiPageItem> };
        };
        return Object.values(data.query?.pages || {});
      } catch {
        return [];
      }
    })
  );

  return batchResults.flat();
}

async function hydrateWikiPagesByTitles(titles: string[], wikiLang: Lang): Promise<WikiPageItem[]> {
  if (titles.length === 0) return [];
  const uniqueTitles = Array.from(new Set(titles));
  const chunks: string[][] = [];
  for (let i = 0; i < uniqueTitles.length; i += 18) {
    chunks.push(uniqueTitles.slice(i, i + 18));
  }

  const batchResults = await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
          chunk.join("|")
        )}&redirects=1&prop=info|coordinates|pageimages|extracts|pageviews&inprop=varianttitles&pvipdays=30&pithumbsize=900&piprop=thumbnail&exintro=1&explaintext=1&exsentences=3&exlimit=max&format=json&origin=*${wikiVariantParam(
          wikiLang
        )}`;
        const res = await fetch(url, {
          headers: WIKI_HEADERS,
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) return [];
        const data = (await res.json()) as {
          query?: { pages?: Record<string, WikiPageItem> };
        };
        return Object.values(data.query?.pages || {}).filter((p) => p.pageid > 0);
      } catch {
        return [];
      }
    })
  );

  return batchResults.flat();
}

async function searchWikiPageIds(query: string, wikiLang: Lang, limit = 22): Promise<number[]> {
  try {
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=${limit}&format=json&origin=*${wikiVariantParam(wikiLang)}`;
    const res = await fetch(url, {
      headers: WIKI_HEADERS,
      signal: AbortSignal.timeout(11000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { search?: Array<{ pageid: number }> };
    };
    return (data.query?.search || []).map((s) => s.pageid);
  } catch {
    return [];
  }
}

async function geoSearchWikiPageIds(
  lat: number,
  lng: number,
  wikiLang: Lang,
  radius = 10000,
  limit = 50
): Promise<number[]> {
  try {
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=${radius}&gslimit=${limit}&format=json&origin=*${wikiVariantParam(
      wikiLang
    )}`;
    const res = await fetch(url, {
      headers: WIKI_HEADERS,
      signal: AbortSignal.timeout(11000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { geosearch?: Array<{ pageid: number }> };
    };
    return (data.query?.geosearch || []).map((g) => g.pageid);
  } catch {
    return [];
  }
}

async function mapTopEnLandmarksToNativeTitles(
  enTitles: string[],
  targetLang: Lang
): Promise<{ nativeTitles: string[]; globalViewsMap: Map<string, number> }> {
  const globalViewsMap = new Map<string, number>();
  if (enTitles.length === 0) return { nativeTitles: [], globalViewsMap };

  const filteredEn = enTitles.filter((t) => !isNonTouristEntity(t, "")).slice(0, 160);

  // Step 1: Fetch 7-day English pageviews in batches of 20 (20*7=140 < 500 cap, zero truncation!)
  const viewChunks: string[][] = [];
  for (let i = 0; i < filteredEn.length; i += 20) {
    viewChunks.push(filteredEn.slice(i, i + 20));
  }

  const rankedEn: Array<{ title: string; views: number }> = [];
  await Promise.all(
    viewChunks.map(async (chunk) => {
      try {
        const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
          chunk.join("|")
        )}&redirects=1&prop=pageviews&pvipdays=7&format=json&origin=*`;
        const res = await fetch(url, {
          headers: WIKI_HEADERS,
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          query?: {
            pages?: Record<string, { title: string; pageid?: number; pageviews?: Record<string, number | null> }>;
          };
        };
        for (const page of Object.values(data.query?.pages || {})) {
          if ((page.pageid ?? -1) < 0) continue;
          const views = sumPageviews(page.pageviews) * 4; // normalize 7d -> ~30d scale
          rankedEn.push({ title: page.title, views });
          globalViewsMap.set(page.title.toLowerCase(), views);
        }
      } catch {
        // ignore batch failure
      }
    })
  );

  rankedEn.sort((a, b) => b.views - a.views);
  const topEn = rankedEn.slice(0, 60);

  if (targetLang === "en") {
    return {
      nativeTitles: Array.from(new Set(topEn.map((e) => e.title))),
      globalViewsMap,
    };
  }

  // Step 2: Map ONLY the top 60 most famous landmarks to native `zh` or `de` in batches of 20 (lllimit=50 never truncates!)
  const langChunks: Array<Array<{ title: string; views: number }>> = [];
  for (let i = 0; i < topEn.length; i += 20) {
    langChunks.push(topEn.slice(i, i + 20));
  }

  const mapped: Array<{ nativeTitle: string; views: number }> = [];
  await Promise.all(
    langChunks.map(async (chunk) => {
      try {
        const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
          chunk.map((c) => c.title).join("|")
        )}&redirects=1&prop=langlinks&lllang=${targetLang}&lllimit=50&format=json&origin=*`;
        const res = await fetch(url, {
          headers: WIKI_HEADERS,
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          query?: {
            pages?: Record<
              string,
              { title: string; langlinks?: Array<{ "*": string }> }
            >;
          };
        };
        for (const page of Object.values(data.query?.pages || {})) {
          const nativeTitle = page.langlinks?.[0]?.["*"];
          const views = globalViewsMap.get(page.title.toLowerCase()) || 0;
          if (nativeTitle) {
            mapped.push({ nativeTitle, views });
            globalViewsMap.set(nativeTitle.toLowerCase(), views);
          }
        }
      } catch {
        // ignore
      }
    })
  );

  mapped.sort((a, b) => b.views - a.views);
  return {
    nativeTitles: Array.from(new Set(mapped.map((m) => m.nativeTitle))),
    globalViewsMap,
  };
}

async function discoverLandmarksInNativeWiki(
  coreCity: string,
  enCity: string,
  lat: number,
  lng: number,
  wikiLang: Lang
): Promise<RealLandmark[]> {
  const targetedQueries =
    wikiLang === "zh"
      ? [
          `"${coreCity}" (著名景点 OR 地标 OR 广场 OR 博物馆 OR 公园 OR 大桥 OR 大厦 OR 自由女神 OR 塔 OR 教堂 OR 城堡 OR 宫)`,
          `"${coreCity}" (旅游景点 OR 世界遗产 OR 5A OR 古迹 OR 城墙 OR 寺 OR 遗址 OR 纪念碑)`,
        ]
      : wikiLang === "de"
      ? [
          `"${coreCity}" (Wahrzeichen OR Sehenswürdigkeit OR Schloss OR Burg OR Dom OR Kirche OR Brücke OR Platz OR Turm)`,
          `"${coreCity}" (Museum OR Altstadt OR Park OR Denkmal OR Palast OR Wolkenkratzer OR Oper)`,
        ]
      : [
          `"${coreCity}" (Landmark OR Square OR Castle OR Palace OR Cathedral OR Temple OR Museum OR Bridge OR Tower OR Statue)`,
          `"${coreCity}" (Tourist attraction OR Park OR Monument OR Memorial OR Skyscraper OR Old Town OR Avenue)`,
        ];

  // Lean 4-call discovery phase (avoids Wikimedia burst throttling & timeouts!)
  const [citySectionTitles, geoIds, searchIds1, enCanonicalTitles] = await Promise.all([
    fetchCityArticleSightsTitles(coreCity, wikiLang),
    geoSearchWikiPageIds(lat, lng, wikiLang, 10000, 45),
    searchWikiPageIds(targetedQueries[0], wikiLang, 22),
    fetchEnCanonicalTourismLinks(enCity),
  ]);

  const { nativeTitles: mappedFamousNativeTitles, globalViewsMap } =
    await mapTopEnLandmarksToNativeTitles(enCanonicalTitles, wikiLang);

  // Prioritize globally famous mapped landmarks FIRST so alphabetical local categories never crowd them out!
  const curatedTitleList = Array.from(
    new Set([...mappedFamousNativeTitles, ...citySectionTitles])
  );
  const curatedTitleSet = new Set(curatedTitleList);
  const allIds = Array.from(new Set([...searchIds1, ...geoIds])).slice(0, 36);

  const [pagesFromTitles, pagesFromIds] = await Promise.all([
    hydrateWikiPagesByTitles(curatedTitleList.slice(0, 54), wikiLang),
    hydrateWikiPagesByIds(allIds, wikiLang),
  ]);

  const pageMap = new Map<number, WikiPageItem>();
  for (const p of [...pagesFromTitles, ...pagesFromIds]) {
    if (p && p.pageid > 0 && !pageMap.has(p.pageid)) {
      pageMap.set(p.pageid, p);
    }
  }

  const extractLandmarksFromPages = (
    pages: Iterable<WikiPageItem>,
    requireThumb: boolean,
    sourceLang: Lang
  ): RealLandmark[] => {
    const out: RealLandmark[] = [];
    const cityLower = coreCity.toLowerCase();

    for (const p of pages) {
      const thumb = p.thumbnail?.source;
      const validThumb = isAuthenticPhotoUrl(thumb) ? upgradeWikiThumbSize(thumb) : "";
      if (requireThumb && !validThumb) continue;

      const coord = p.coordinates?.[0];
      if (!coord) continue;
      const distKm = haversineKm(lat, lng, coord.lat, coord.lon);
      if (distKm > 42) continue;

      // ALWAYS use the Simplified Chinese converted title when sourceLang === "zh"!
      const displayTitle = getConvertedTitle(p, sourceLang);
      const extract = (p.extract || "").trim();
      const nativeViews = sumPageviews(p.pageviews);
      const globalEnViews =
        globalViewsMap.get(p.title.toLowerCase()) ||
        globalViewsMap.get(displayTitle.toLowerCase()) ||
        0;
      const effectiveViews = Math.max(nativeViews, globalEnViews);
      const isFromCurated = curatedTitleSet.has(p.title) || curatedTitleSet.has(displayTitle);

      const { score, category } = classifyAndScoreLandmark(
        displayTitle,
        extract,
        coreCity,
        effectiveViews,
        distKm,
        isFromCurated
      );
      if (score < (requireThumb ? 40 : 25)) continue;

      if (distKm > 15 && effectiveViews < 5000) {
        const mentionsCity =
          displayTitle.toLowerCase().includes(cityLower) ||
          extract.toLowerCase().includes(cityLower);
        if (!mentionsCity) continue;
      }

      const cleanDesc =
        extract.length > 180 ? `${extract.slice(0, 175).trim()}…` : extract || displayTitle;
      const durationMinutes = estimateVisitDurationMinutes(displayTitle, extract, category);

      out.push({
        title: displayTitle,
        subtitle: `${coreCity} · ${distKm < 1 ? "<1" : distKm.toFixed(1)} km`,
        description: cleanDesc,
        category,
        lat: Number(coord.lat.toFixed(4)),
        lng: Number(coord.lon.toFixed(4)),
        imageUrl: validThumb,
        landmarkQuery: displayTitle,
        durationMinutes,
        monthlyViews: effectiveViews,
        isNightHighlight: isEveningOrSunsetIcon(displayTitle, extract),
        score,
      });
    }
    return out;
  };

  let results = extractLandmarksFromPages(pageMap.values(), true, wikiLang);

  // Relaxed pass if fewer than 4 landmarks had immediate thumbnails
  if (results.length < 4 && pageMap.size > 0) {
    results = extractLandmarksFromPages(pageMap.values(), false, wikiLang);
  }

  // Last-resort English Wikipedia geosearch fallback if native wiki yielded < 3 sights
  if (results.length < 3 && wikiLang !== "en") {
    const enGeoIds = await geoSearchWikiPageIds(lat, lng, "en", 10000, 30);
    if (enGeoIds.length > 0) {
      const enPages = await hydrateWikiPagesByIds(enGeoIds.slice(0, 24), "en");
      const enLandmarks = extractLandmarksFromPages(enPages, true, "en");
      results = [...results, ...enLandmarks];
    }
  }

  return results;
}

function deduplicateAndRank(items: RealLandmark[]): RealLandmark[] {
  const sorted = [...items].sort((a, b) => b.score - a.score);
  const kept: RealLandmark[] = [];

  for (const item of sorted) {
    const normTitle = item.title.toLowerCase().replace(/[\s()（）\-·]/g, "");
    const isDup = kept.some((k) => {
      const kNorm = k.title.toLowerCase().replace(/[\s()（）\-·]/g, "");
      if (kNorm === normTitle || kNorm.includes(normTitle) || normTitle.includes(kNorm)) {
        return true;
      }
      if (k.imageUrl === item.imageUrl) return true;
      if (haversineKm(k.lat, k.lng, item.lat, item.lng) < 0.06) return true;
      return false;
    });
    if (!isDup) kept.push(item);
  }

  return kept;
}

const cityProfileCache = new Map<string, RealCityProfile>();

export async function discoverRealCityProfile(
  destinationQuery: string,
  lang: Lang
): Promise<RealCityProfile | null> {
  const cacheKey = `${lang}:${destinationQuery.trim().toLowerCase()}`;
  const cached = cityProfileCache.get(cacheKey);
  if (cached) return cached;

  const geo = await geocodeCity(destinationQuery, lang);
  if (!geo) return null;

  const enLookupCity = geo.enName.toLowerCase() === "new york" ? "New York City" : geo.enName;

  const [citySummaryLocal, citySummaryEn, nativeLandmarks] = await Promise.all([
    fetchWikiSummaryPhoto(geo.coreName, lang),
    lang !== "en"
      ? fetchWikiSummaryPhoto(enLookupCity, "en")
      : Promise.resolve({ imageUrl: null, extract: "", title: enLookupCity }),
    discoverLandmarksInNativeWiki(geo.coreName, enLookupCity, geo.lat, geo.lng, lang),
  ]);

  const ranked = deduplicateAndRank(nativeLandmarks);

  const coverImage =
    citySummaryLocal.imageUrl ||
    citySummaryEn.imageUrl ||
    ranked[0]?.imageUrl ||
    "";

  if (ranked.length === 0 && !coverImage) {
    return null;
  }

  const finalCityName =
    lang === "zh" && citySummaryLocal.title && citySummaryLocal.title.length <= 10
      ? cleanCityDisplayName(citySummaryLocal.title)
      : geo.coreName;

  const profile: RealCityProfile = {
    name: finalCityName,
    canonicalName: enLookupCity,
    country: geo.country,
    lat: geo.lat,
    lng: geo.lng,
    coverImage,
    summary: citySummaryLocal.extract || citySummaryEn.extract || "",
    landmarks: ranked.slice(0, 30),
  };

  cityProfileCache.set(cacheKey, profile);
  cityProfileCache.set(`${lang}:${finalCityName.toLowerCase()}`, profile);
  return profile;
}

const photoResultCache = new Map<string, string | null>();

async function searchWikimediaCommonsPhoto(query: string): Promise<string | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      `${query} filetype:bitmap`
    )}&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=960&format=json&origin=*`;
    const res = await fetch(url, {
      headers: WIKI_HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            index?: number;
            imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      if (info.mime && !/(jpeg|jpg|png|webp)/i.test(info.mime)) continue;
      const candidate = info.thumburl || info.url || null;
      if (isAuthenticPhotoUrl(candidate)) {
        return upgradeWikiThumbSize(candidate);
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Resolves a single real landmark photograph using Wikipedia REST summary first,
 * then Wikipedia search (sorted by relevance index), then Wikimedia Commons bitmap search,
 * with server-side caching for instant repeat lookups.
 */
export async function resolveRealLandmarkPhoto(
  query: string,
  lang: Lang = "en"
): Promise<string | null> {
  const cleanQ = query.trim();
  if (!cleanQ) return null;

  const cacheKey = `${lang}:${cleanQ.toLowerCase()}`;
  if (photoResultCache.has(cacheKey)) {
    return photoResultCache.get(cacheKey) ?? null;
  }

  const hasCjk = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(cleanQ);
  const langsToTry: Lang[] = hasCjk
    ? ["zh", "en"]
    : lang === "de"
    ? ["de", "en"]
    : ["en"];

  for (const l of langsToTry) {
    // 1. Direct REST summary (fastest & most accurate for exact Wikipedia article titles)
    try {
      const restRes = await fetch(
        `https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanQ)}`,
        { headers: WIKI_HEADERS, signal: AbortSignal.timeout(9000) }
      );
      if (restRes.ok) {
        const data = (await restRes.json()) as {
          type?: string;
          thumbnail?: { source?: string };
          originalimage?: { source?: string };
        };
        if (data.type !== "disambiguation") {
          const candidate = data.thumbnail?.source || data.originalimage?.source || null;
          if (isAuthenticPhotoUrl(candidate)) {
            const url = upgradeWikiThumbSize(candidate);
            photoResultCache.set(cacheKey, url);
            return url;
          }
        }
      }
    } catch {
      // continue
    }

    // 2. Fallback: exact Wikipedia search within the same language (respecting search relevance rank `index`!)
    try {
      const searchUrl = `https://${l}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        cleanQ
      )}&gsrlimit=3&prop=pageimages&pithumbsize=900&piprop=thumbnail&format=json&origin=*${wikiVariantParam(
        l
      )}`;
      const res = await fetch(searchUrl, {
        headers: WIKI_HEADERS,
        signal: AbortSignal.timeout(9000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        query?: { pages?: Record<string, WikiPageItem & { index?: number }> };
      };
      const pages = Object.values(data.query?.pages || {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      for (const p of pages) {
        if (isAuthenticPhotoUrl(p.thumbnail?.source)) {
          const url = upgradeWikiThumbSize(p.thumbnail!.source!);
          photoResultCache.set(cacheKey, url);
          return url;
        }
      }
    } catch {
      // continue
    }
  }

  // 3. Level-3 Fallback: Wikimedia Commons direct landscape bitmap search
  const commonsUrl = await searchWikimediaCommonsPhoto(cleanQ);
  photoResultCache.set(cacheKey, commonsUrl);
  return commonsUrl;
}
