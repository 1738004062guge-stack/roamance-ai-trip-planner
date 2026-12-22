"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Plane,
  BedDouble,
  Utensils,
  Ticket,
  ShoppingBag,
  Plus,
  Trash2,
  Wallet,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { BudgetItem, Lang, TripPlan } from "@/types/trip";
import { I18N } from "@/lib/i18n";
import {
  CURRENCIES,
  CurrencyCode,
  convertFromCny,
  convertToCny,
  formatMoney,
} from "@/lib/currency";

interface BudgetPanelProps {
  trip: TripPlan;
  lang: Lang;
  currency: CurrencyCode;
  onUpdateBudget: (items: BudgetItem[], targetBudgetCny?: number) => void;
  onAutoScaleToTarget: (targetBudgetCny: number) => void;
}

const CATEGORY_STYLE: Record<
  BudgetItem["category"],
  { color: string; bg: string; icon: React.ReactNode }
> = {
  transport: { color: "#1C1917", bg: "#EAE4DC", icon: <Plane className="h-4 w-4" /> },
  stay: { color: "#C86D51", bg: "#F8ECE8", icon: <BedDouble className="h-4 w-4" /> },
  food: { color: "#586F5B", bg: "#EDF2EE", icon: <Utensils className="h-4 w-4" /> },
  activity: { color: "#A47E53", bg: "#F6F0E6", icon: <Ticket className="h-4 w-4" /> },
  shopping: { color: "#7C6E85", bg: "#F2EEF5", icon: <ShoppingBag className="h-4 w-4" /> },
};

const QUICK_BUDGETS_CNY = [3000, 5000, 8000, 12000, 20000];

export function BudgetPanel({
  trip,
  lang,
  currency,
  onUpdateBudget,
  onAutoScaleToTarget,
}: BudgetPanelProps) {
  const t = I18N[lang];
  const curMeta = CURRENCIES[currency];

  const baseTargetCny = trip.targetBudget || trip.totalBudget;
  const [targetInputDisplay, setTargetInputDisplay] = useState(
    String(convertFromCny(baseTargetCny, currency))
  );
  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newCategory, setNewCategory] = useState<BudgetItem["category"]>("shopping");

  useEffect(() => {
    setTargetInputDisplay(String(convertFromCny(trip.targetBudget || trip.totalBudget, currency)));
  }, [trip.targetBudget, trip.totalBudget, currency]);

  const plannedTotalCny = trip.budgetBreakdown.reduce((sum, item) => sum + item.amount, 0);
  const parsedDisplayNum = Number(targetInputDisplay.replace(/[^\d]/g, "")) || 0;
  const parsedTargetCny = Math.max(500, convertToCny(parsedDisplayNum, currency) || plannedTotalCny);
  const diffCny = parsedTargetCny - plannedTotalCny;
  const dailyAvgCny = Math.round(plannedTotalCny / Math.max(1, trip.daysCount));

  // Two-way live itinerary cost analytics (per-day stop spend + ticket/food totals)
  const itineraryCostStats = useMemo(() => {
    let ticketCny = 0;
    let foodCny = 0;
    const perDay = trip.days.map((d) => {
      let dayTotal = 0;
      for (const s of d.stops) {
        const c = Math.max(0, s.estimatedCost || 0);
        dayTotal += c;
        if (s.category === "food" || s.category === "cafe") {
          foodCny += c;
        } else {
          ticketCny += c;
        }
      }
      return {
        day: d.day,
        cityName: d.cityName,
        stopCount: d.stops.length,
        totalCny: dayTotal,
      };
    });
    const maxDayCny = Math.max(1, ...perDay.map((p) => p.totalCny));
    return {
      ticketCny,
      foodCny,
      stopsGrandTotalCny: ticketCny + foodCny,
      perDay,
      maxDayCny,
    };
  }, [trip.days]);

  const handleSyncFromItinerary = () => {
    const nextItems = trip.budgetBreakdown.map((item) => {
      if (item.category === "activity" && itineraryCostStats.ticketCny > 0) {
        return {
          ...item,
          amount: itineraryCostStats.ticketCny,
          note:
            lang === "zh"
              ? "已按当前行程所有景点门票合计同步"
              : lang === "de"
              ? "Synchronisiert mit aktuellen Tages-Tickets"
              : "Synced from current itinerary landmark tickets",
        };
      }
      if (item.category === "food" && itineraryCostStats.foodCny > 0) {
        const estimatedFullDining = Math.max(
          itineraryCostStats.foodCny,
          Math.round(itineraryCostStats.foodCny + trip.days.length * 160)
        );
        return {
          ...item,
          amount: estimatedFullDining,
          note:
            lang === "zh"
              ? `含行程内美食站 ${formatMoney(itineraryCostStats.foodCny, currency)} + 每日正餐估算`
              : lang === "de"
              ? `Inkl. Essensstopps (${formatMoney(itineraryCostStats.foodCny, currency)}) + Tagesmahlzeiten`
              : `Includes ${formatMoney(itineraryCostStats.foodCny, currency)} itinerary dining + daily meals`,
        };
      }
      return item;
    });
    onUpdateBudget(nextItems, parsedTargetCny);
  };

  const handleTargetChange = (val: string) => {
    const clean = val.replace(/[^\d]/g, "");
    setTargetInputDisplay(clean);
    const num = Number(clean);
    if (num > 0) {
      const asCny = Math.max(500, convertToCny(num, currency));
      onUpdateBudget(trip.budgetBreakdown, asCny);
    }
  };

  const handleAmountChange = (id: string, displayVal: string) => {
    const num = Math.max(0, Number(displayVal.replace(/[^\d]/g, "")) || 0);
    const asCny = convertToCny(num, currency);
    onUpdateBudget(
      trip.budgetBreakdown.map((item) => (item.id === id ? { ...item, amount: asCny } : item)),
      parsedTargetCny
    );
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const amtDisplay = Math.max(0, Number(newAmount) || 0);
    const amtCny = convertToCny(amtDisplay, currency);
    onUpdateBudget(
      [
        ...trip.budgetBreakdown,
        {
          id: `custom-b-${Date.now()}`,
          category: newCategory,
          label: newLabel.trim(),
          amount: amtCny,
          note: lang === "en" ? "Custom budget item" : lang === "de" ? "Eigener Posten" : "自定义预算项",
        },
      ],
      parsedTargetCny
    );
    setNewLabel("");
    setNewAmount("");
  };

  const handleDelete = (id: string) => {
    onUpdateBudget(
      trip.budgetBreakdown.filter((i) => i.id !== id),
      parsedTargetCny
    );
  };

  const absDiffFormatted = formatMoney(Math.abs(diffCny), currency);

  return (
    <div className="space-y-5">
      {/* Custom User-Defined Total Budget Target Control */}
      <div className="rounded-3xl border border-[#E5DDD2] bg-white p-6 shadow-[0_8px_30px_rgba(38,30,22,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#C86D51]">
              {t.budgetEyebrow} · {currency}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#1C1917] flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#C86D51]" />
              {t.budgetTargetLabel}
            </h3>
            <p className="mt-1 text-xs text-[#78716C] max-w-md">{t.budgetTargetDesc}</p>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-2">
            <div className="flex items-center rounded-2xl border-2 border-[#C86D51]/40 bg-[#FAF7F2] px-4 py-2.5 focus-within:border-[#C86D51] focus-within:bg-white transition">
              <span className="font-mono-num text-base font-semibold text-[#C86D51] mr-1.5">
                {curMeta.symbol}
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={targetInputDisplay}
                onChange={(e) => handleTargetChange(e.target.value)}
                aria-label={t.budgetTargetLabel}
                className="w-28 bg-transparent font-mono-num text-xl font-bold text-[#1C1917] outline-none text-right"
              />
            </div>

            <button
              type="button"
              onClick={() => onAutoScaleToTarget(parsedTargetCny)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
            >
              {t.budgetAutoScaleBtn}
            </button>
          </div>
        </div>

        {/* Quick Budget Presets converted to current currency */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {QUICK_BUDGETS_CNY.map((amtCny) => (
            <button
              key={amtCny}
              type="button"
              onClick={() => {
                setTargetInputDisplay(String(convertFromCny(amtCny, currency)));
                onAutoScaleToTarget(amtCny);
              }}
              className={`rounded-full border px-3 py-1 font-mono-num text-xs transition cursor-pointer ${
                Math.abs(parsedTargetCny - amtCny) < 100
                  ? "border-[#C86D51] bg-[#F8ECE8] font-semibold text-[#C86D51]"
                  : "border-[#EAE3D8] bg-[#FAF7F2] text-[#6B645C] hover:border-[#C86D51]"
              }`}
            >
              {formatMoney(amtCny, currency)}
            </button>
          ))}
        </div>

        {/* Target vs Planned Status Banner */}
        <div
          className={`mt-4 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium ${
            diffCny < -10
              ? "bg-[#FDF2EE] text-[#B84A2E] border border-[#F3D2C7]"
              : "bg-[#EDF2EE] text-[#455C48] border border-[#D8E5DA]"
          }`}
        >
          {diffCny < -10 ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>
            {Math.abs(diffCny) <= 10
              ? t.budgetExactTarget
              : diffCny > 10
              ? t.budgetWithinTarget(absDiffFormatted)
              : t.budgetOverTarget(absDiffFormatted)}
          </span>
        </div>

        {/* Planned Total + Daily Average + Stacked Bar */}
        <div className="mt-6 pt-5 border-t border-[#F0EAE0]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] text-[#8C8378]">{t.budgetPlannedTotal}</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                  {formatMoney(plannedTotalCny, currency)}
                </span>
                <span className="font-mono-num text-xs text-[#8C8378]">
                  / {formatMoney(parsedTargetCny, currency)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D8] px-4 py-2 text-right">
              <p className="text-[11px] text-[#8C8378]">{t.budgetDailyAvg}</p>
              <p className="font-mono-num text-sm font-semibold text-[#1C1917]">
                {formatMoney(dailyAvgCny, currency)} {t.budgetPerDay}
              </p>
            </div>
          </div>

          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#F2ECE3] p-0.5 gap-0.5">
            {trip.budgetBreakdown.map((item) => {
              const pct = plannedTotalCny > 0 ? (item.amount / plannedTotalCny) * 100 : 0;
              if (pct <= 0) return null;
              const style = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.shopping;
              return (
                <div
                  key={item.id}
                  style={{ width: `${pct}%`, backgroundColor: style.color }}
                  className="h-full rounded-full transition-all duration-300"
                  title={`${item.label}: ${formatMoney(item.amount, currency)}`}
                />
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-3">
            {trip.budgetBreakdown.map((item) => {
              const pct = plannedTotalCny > 0 ? Math.round((item.amount / plannedTotalCny) * 100) : 0;
              const style = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.shopping;
              return (
                <div key={item.id} className="flex items-center gap-1.5 text-[11px] text-[#6B645C]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.color }} />
                  <span>{t.budgetCategories[item.category] || item.label}</span>
                  <span className="font-mono-num text-[#9A9186]">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Itinerary Spend Sync & Per-Day Breakdown Card */}
      <div className="rounded-3xl border border-[#EAE3D8] bg-white p-5 shadow-[0_6px_22px_rgba(38,30,22,0.03)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-editorial text-[11px] uppercase tracking-[0.2em] text-[#586F5B]">
              {lang === "zh"
                ? "行程 × 预算双向联动"
                : lang === "de"
                ? "ROUTEN- & BUDGET-SYNC"
                : "ITINERARY × BUDGET SYNC"}
            </p>
            <h4 className="mt-0.5 text-sm font-semibold text-[#1C1917]">
              {lang === "zh"
                ? `当前行程景点门票与美食站合计：${formatMoney(itineraryCostStats.stopsGrandTotalCny, currency)}`
                : lang === "de"
                ? `Aktuelle Routen-Stationen gesamt: ${formatMoney(itineraryCostStats.stopsGrandTotalCny, currency)}`
                : `Live Itinerary Stops Total: ${formatMoney(itineraryCostStats.stopsGrandTotalCny, currency)}`}
            </h4>
            <p className="mt-0.5 text-[11px] text-[#78716C]">
              {lang === "zh"
                ? `含景点/博物馆门票 ${formatMoney(itineraryCostStats.ticketCny, currency)} + 美食站点 ${formatMoney(itineraryCostStats.foodCny, currency)}`
                : lang === "de"
                ? `Tickets ${formatMoney(itineraryCostStats.ticketCny, currency)} + Kulinarik ${formatMoney(itineraryCostStats.foodCny, currency)}`
                : `Tickets ${formatMoney(itineraryCostStats.ticketCny, currency)} + Dining stops ${formatMoney(itineraryCostStats.foodCny, currency)}`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSyncFromItinerary}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C86D51]/40 bg-[#FDF6F2] px-3.5 py-2 text-xs font-semibold text-[#C86D51] hover:bg-[#C86D51] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {lang === "zh"
                ? "按当前行程同步门票与餐饮"
                : lang === "de"
                ? "Aus Route synchronisieren"
                : "Sync from Itinerary Stops"}
            </span>
          </button>
        </div>

        {/* Per-Day Spend Horizontal Bars */}
        <div className="space-y-2 pt-2 border-t border-[#F2ECE3]">
          {itineraryCostStats.perDay.map((d) => {
            const widthPct = Math.max(6, Math.round((d.totalCny / itineraryCostStats.maxDayCny) * 100));
            return (
              <div key={d.day} className="flex items-center gap-3 text-xs">
                <span className="w-24 shrink-0 font-mono-num text-[11px] font-medium text-[#57514A] truncate">
                  {lang === "zh" ? `第 ${d.day} 天` : lang === "de" ? `Tag 0${d.day}` : `Day 0${d.day}`}
                  {d.cityName ? ` · ${d.cityName}` : ""}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F2ECE3]">
                  <div
                    className="h-full rounded-full bg-[#C86D51]/85 transition-all duration-300"
                    style={{ width: `${d.totalCny > 0 ? widthPct : 4}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right font-mono-num text-[11px] font-semibold text-[#1C1917]">
                  {d.totalCny > 0 ? formatMoney(d.totalCny, currency) : t.freeLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editable Category Cards */}
      <div className="space-y-3">
        {trip.budgetBreakdown.map((item) => {
          const style = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.shopping;
          const displayVal = convertFromCny(item.amount, currency);
          return (
            <div
              key={item.id}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#EAE3D8] bg-white p-4 transition hover:border-[#D4C8B8]"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: style.bg, color: style.color }}
                >
                  {style.icon}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#1C1917]">{item.label}</h4>
                  <p className="mt-0.5 text-xs text-[#78716C]">{item.note}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <div className="flex items-center rounded-xl border border-[#EAE3D8] bg-[#FAF7F2] px-3 py-1.5 focus-within:border-[#C86D51]">
                  <span className="text-xs text-[#8C8378] mr-1">{curMeta.symbol}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={displayVal}
                    onChange={(e) => handleAmountChange(item.id, e.target.value)}
                    className="w-24 bg-transparent text-right font-mono-num text-sm font-semibold text-[#1C1917] outline-none"
                    aria-label={item.label}
                  />
                </div>
                {trip.budgetBreakdown.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#A8A095] opacity-70 hover:bg-red-50 hover:text-red-500 hover:opacity-100 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Budget Item */}
      <form
        onSubmit={handleAddItem}
        className="rounded-2xl border border-dashed border-[#D8CEC0] bg-[#FAF7F2]/80 p-4"
      >
        <p className="text-xs font-medium text-[#6B645C] mb-3 flex items-center gap-1.5">
          <Wallet className="h-3.5 w-3.5 text-[#C86D51]" />
          {t.budgetAddHeading}
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as BudgetItem["category"])}
            className="rounded-xl border border-[#EAE3D8] bg-white px-3 py-2 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
          >
            {(Object.keys(t.budgetCategories) as Array<BudgetItem["category"]>).map((cat) => (
              <option key={cat} value={cat}>
                {t.budgetCategories[cat]}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder={t.budgetAddPlaceholder}
            className="flex-1 rounded-xl border border-[#EAE3D8] bg-white px-3.5 py-2 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
          />
          <input
            type="number"
            min="0"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder={`${curMeta.symbol}`}
            className="w-full sm:w-28 rounded-xl border border-[#EAE3D8] bg-white px-3.5 py-2 font-mono-num text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.budgetAddBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
