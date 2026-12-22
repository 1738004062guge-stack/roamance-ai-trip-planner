import { Lang } from "@/types/trip";

export type CurrencyCode = "CNY" | "EUR" | "USD" | "JPY";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  rateFromCny: number; // 1 CNY = X currency
  label: Record<Lang, string>;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  CNY: {
    code: "CNY",
    symbol: "¥",
    rateFromCny: 1,
    label: { zh: "人民币 CNY", en: "CNY ¥", de: "CNY ¥" },
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    rateFromCny: 0.13,
    label: { zh: "欧元 EUR", en: "EUR €", de: "EUR €" },
  },
  USD: {
    code: "USD",
    symbol: "$",
    rateFromCny: 0.14,
    label: { zh: "美元 USD", en: "USD $", de: "USD $" },
  },
  JPY: {
    code: "JPY",
    symbol: "JP¥",
    rateFromCny: 21.2,
    label: { zh: "日元 JPY", en: "JPY ¥", de: "JPY ¥" },
  },
};

export const CURRENCY_ORDER: CurrencyCode[] = ["CNY", "EUR", "USD", "JPY"];

export function convertFromCny(amountCny: number, currency: CurrencyCode): number {
  const raw = amountCny * CURRENCIES[currency].rateFromCny;
  if (currency === "JPY") return Math.round(raw / 100) * 100;
  if (currency === "CNY") return Math.round(raw);
  return Math.round(raw);
}

export function convertToCny(amountInCurrency: number, currency: CurrencyCode): number {
  const rate = CURRENCIES[currency].rateFromCny;
  if (rate <= 0) return Math.round(amountInCurrency);
  return Math.round(amountInCurrency / rate);
}

export function formatMoney(amountCny: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency];
  const converted = convertFromCny(amountCny, currency);
  return `${meta.symbol}${converted.toLocaleString()}`;
}
