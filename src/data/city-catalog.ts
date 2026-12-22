import { POPULAR_CITIES } from "@/data/popular-cities";
import { Lang } from "@/types/trip";

export type CityRegion = "china" | "asia" | "europe" | "americas_oceania";

export interface CatalogCity {
  id: string;
  name: Record<Lang, string>;
  country: Record<Lang, string>;
  region: CityRegion;
  aliases: string[];
  defaultDays: number;
  defaultBudget: number;
  tagline: Record<Lang, string>;
  isFlagship?: boolean;
}

const CORE_FLAGSHIP_CITIES: CatalogCity[] = [
  {
    id: "kyoto",
    name: { zh: "京都", en: "Kyoto", de: "Kyoto" },
    country: { zh: "日本", en: "Japan", de: "Japan" },
    region: "asia",
    aliases: ["京都", "kyoto"],
    defaultDays: 3,
    defaultBudget: 7500,
    tagline: { zh: "清水寺 · 金阁寺 · 伏见稻荷", en: "Kiyomizu · Kinkaku-ji · Arashiyama", de: "Tempel · Bambuswald · Gion" },
    isFlagship: true,
  },
  {
    id: "paris",
    name: { zh: "巴黎", en: "Paris", de: "Paris" },
    country: { zh: "法国", en: "France", de: "Frankreich" },
    region: "europe",
    aliases: ["巴黎", "paris"],
    defaultDays: 3,
    defaultBudget: 14000,
    tagline: { zh: "埃菲尔铁塔 · 卢浮宫 · 塞纳河", en: "Eiffel Tower · Louvre · Montmartre", de: "Eiffelturm · Louvre · Seine" },
    isFlagship: true,
  },
  {
    id: "berlin",
    name: { zh: "柏林", en: "Berlin", de: "Berlin" },
    country: { zh: "德国", en: "Germany", de: "Deutschland" },
    region: "europe",
    aliases: ["柏林", "berlin"],
    defaultDays: 3,
    defaultBudget: 11000,
    tagline: { zh: "勃兰登堡门 · 博物馆岛 · 东边画廊", en: "Brandenburg Gate · Museum Island", de: "Brandenburger Tor · Museumsinsel" },
    isFlagship: true,
  },
  {
    id: "jeju",
    name: { zh: "济州岛", en: "Jeju Island", de: "Jeju-Insel" },
    country: { zh: "韩国", en: "South Korea", de: "Südkorea" },
    region: "asia",
    aliases: ["济州岛", "济州", "jeju"],
    defaultDays: 3,
    defaultBudget: 5200,
    tagline: { zh: "城山日出峰 · 牛岛 · 柱状节理带", en: "Seongsan · Udo · Volcanic Coast", de: "Seongsan · Vulkan-Küste" },
    isFlagship: true,
  },
  {
    id: "tokyo",
    name: { zh: "东京", en: "Tokyo", de: "Tokio" },
    country: { zh: "日本", en: "Japan", de: "Japan" },
    region: "asia",
    aliases: ["东京", "tokyo", "tokio"],
    defaultDays: 3,
    defaultBudget: 8500,
    tagline: { zh: "浅草寺 · 明治神宫 · 涩谷 · 东京塔", en: "Senso-ji · Shibuya · Tokyo Tower", de: "Senso-ji · Shibuya · Tokyo Tower" },
  },
  {
    id: "seoul",
    name: { zh: "首尔", en: "Seoul", de: "Seoul" },
    country: { zh: "韩国", en: "South Korea", de: "Südkorea" },
    region: "asia",
    aliases: ["首尔", "seoul"],
    defaultDays: 3,
    defaultBudget: 6000,
    tagline: { zh: "景福宫 · 北村韩屋 · 南山首尔塔", en: "Gyeongbokgung · Bukchon · N Tower", de: "Königspaläste · Bukchon · Namsan" },
  },
];

function inferRegion(countryEn: string): CityRegion {
  const c = countryEn.toLowerCase();
  if (c === "china" || c === "hong kong") return "china";
  if (/(japan|singapore|thailand|korea|vietnam|malaysia|indonesia)/.test(c)) return "asia";
  if (/(united states|usa|canada|australia|new zealand)/.test(c)) return "americas_oceania";
  return "europe";
}

export const CITY_CATALOG: CatalogCity[] = [
  ...CORE_FLAGSHIP_CITIES,
  ...POPULAR_CITIES.map((city) => ({
    id: city.aliases[1] || city.aliases[0],
    name: city.name,
    country: city.country,
    region: inferRegion(city.country.en),
    aliases: city.aliases,
    defaultDays: 3,
    defaultBudget: city.defaultBudget,
    tagline: {
      zh: city.spots.slice(0, 3).map((s) => s.title.zh.split(/[（(&]/)[0].trim()).join(" · "),
      en: city.spots.slice(0, 3).map((s) => s.title.en.split(/[(&]/)[0].trim()).join(" · "),
      de: city.spots.slice(0, 3).map((s) => s.title.de.split(/[(&]/)[0].trim()).join(" · "),
    },
  })),
];

export function searchCityCatalog(query: string, lang: Lang): CatalogCity[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITY_CATALOG.slice(0, 12);
  return CITY_CATALOG.filter(
    (c) =>
      c.aliases.some((a) => a.toLowerCase().includes(q) || q.includes(a.toLowerCase())) ||
      c.name[lang].toLowerCase().includes(q) ||
      c.country[lang].toLowerCase().includes(q) ||
      c.tagline[lang].toLowerCase().includes(q)
  ).slice(0, 8);
}

export const MULTI_CITY_PRESETS: Array<{
  label: Record<Lang, string>;
  legs: Array<{ dest: Record<Lang, string>; days: number }>;
  budget: number;
}> = [
  {
    label: {
      zh: "东欧多瑙河双城 · 维也纳 2天 + 布达佩斯 2天",
      en: "Danube Duo · Vienna 2D + Budapest 2D",
      de: "Donau-Duo · Wien 2T + Budapest 2T",
    },
    legs: [
      { dest: { zh: "维也纳", en: "Vienna", de: "Wien" }, days: 2 },
      { dest: { zh: "布达佩斯", en: "Budapest", de: "Budapest" }, days: 2 },
    ],
    budget: 14500,
  },
  {
    label: {
      zh: "日本关西经典 · 京都 2天 + 大阪 2天",
      en: "Kansai Classic · Kyoto 2D + Osaka 2D",
      de: "Kansai-Klassiker · Kyoto 2T + Osaka 2T",
    },
    legs: [
      { dest: { zh: "京都", en: "Kyoto", de: "Kyoto" }, days: 2 },
      { dest: { zh: "大阪", en: "Osaka", de: "Osaka" }, days: 2 },
    ],
    budget: 10500,
  },
  {
    label: {
      zh: "彩云之南双城 · 大理 2天 + 丽江 2天",
      en: "Yunnan Duo · Dali 2D + Lijiang 2D",
      de: "Yunnan-Route · Dali 2T + Lijiang 2T",
    },
    legs: [
      { dest: { zh: "大理", en: "Dali", de: "Dali" }, days: 2 },
      { dest: { zh: "丽江", en: "Lijiang", de: "Lijiang" }, days: 2 },
    ],
    budget: 5600,
  },
];
