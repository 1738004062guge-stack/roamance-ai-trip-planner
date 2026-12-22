"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Footprints,
  GripVertical,
  Utensils,
} from "lucide-react";
import { CurrencyCode, formatMoney } from "@/lib/currency";
import { I18N } from "@/lib/i18n";
import {
  computeDayPacing,
  getDayDateMeta,
  getLandmarkAdvisory,
} from "@/lib/travel-intelligence";
import { DayWeatherIntel, getWeatherEmoji } from "@/lib/weather-intel";
import { Lang, TripPlan } from "@/types/trip";

interface OverviewBoardProps {
  trip: TripPlan;
  lang: Lang;
  currency: CurrencyCode;
  startDate: string;
  weatherByDay: Record<number, DayWeatherIntel>;
  checkedIds: Set<string>;
  onJumpToDay: (dayNum: number) => void;
  onMoveStopCrossDay: (fromDay: number, stopId: string, toDay: number, insertIndex?: number) => void;
  onSelectStopOnMap: (stopId: string, dayNum: number) => void;
}

export function OverviewBoard({
  trip,
  lang,
  currency,
  startDate,
  weatherByDay,
  checkedIds,
  onJumpToDay,
  onMoveStopCrossDay,
  onSelectStopOnMap,
}: OverviewBoardProps) {
  const t = I18N[lang];
  const [dragging, setDragging] = useState<{ fromDay: number; stopId: string } | null>(null);
  const [dropTargetDay, setDropTargetDay] = useState<number | null>(null);

  const pacingLabel = (level: "relaxed" | "balanced" | "intense") => {
    if (level === "intense") {
      return lang === "zh" ? "暴走偏累" : lang === "de" ? "Intensiv" : "Intense";
    }
    if (level === "relaxed") {
      return lang === "zh" ? "轻松漫游" : lang === "de" ? "Entspannt" : "Relaxed";
    }
    return lang === "zh" ? "节奏适中" : lang === "de" ? "Ausgewogen" : "Balanced";
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-[#EAE3D8] bg-white p-5 shadow-[0_8px_24px_rgba(38,30,22,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.2em] text-[#C86D51]">
              {lang === "zh"
                ? "多天全程对比看板"
                : lang === "de"
                ? "MEHRTAGES-ÜBERSICHT"
                : "MULTI-DAY OVERVIEW BOARD"}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#1C1917]">
              {lang === "zh"
                ? `${trip.destination} · ${trip.days.length} 天行程一屏纵览`
                : lang === "de"
                ? `${trip.destination} · ${trip.days.length} Tage auf einen Blick`
                : `${trip.destination} · ${trip.days.length}-Day Side-by-Side Overview`}
            </h2>
          </div>
          <span className="rounded-full bg-[#FAF7F2] border border-[#EAE3D8] px-3 py-1 text-[11px] text-[#6B645C]">
            {lang === "zh"
              ? "支持直接把景点跨天拖入任意一天"
              : lang === "de"
              ? "Stationen direkt zwischen Tagen ziehen"
              : "Drag any stop card across columns to move days"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trip.days.map((dayObj) => {
          const dMeta = getDayDateMeta(startDate, dayObj.day, lang);
          const dWeather = weatherByDay[dayObj.day];
          const pacing = computeDayPacing(dayObj.stops, trip.hotel);
          const closedCount = dayObj.stops.filter(
            (s) => getLandmarkAdvisory(s, dMeta.weekday, lang).isClosedOnDate
          ).length;
          const isDropHere = dropTargetDay === dayObj.day && dragging?.fromDay !== dayObj.day;

          return (
            <div
              key={dayObj.day}
              onDragOver={(e) => {
                e.preventDefault();
                if (dropTargetDay !== dayObj.day) setDropTargetDay(dayObj.day);
              }}
              onDragLeave={() => {
                if (dropTargetDay === dayObj.day) setDropTargetDay(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging && dragging.fromDay !== dayObj.day) {
                  onMoveStopCrossDay(dragging.fromDay, dragging.stopId, dayObj.day);
                }
                setDragging(null);
                setDropTargetDay(null);
              }}
              className={`flex flex-col rounded-3xl border bg-white p-4 transition-all ${
                isDropHere
                  ? "border-[#C86D51] ring-2 ring-[#C86D51]/25 bg-[#FFFDF9]"
                  : "border-[#EAE3D8] shadow-[0_8px_24px_rgba(38,30,22,0.03)]"
              }`}
            >
              {/* Column Header */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F2ECE3]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#C86D51] px-2.5 py-0.5 font-mono-num text-[11px] font-semibold text-white">
                      {lang === "zh"
                        ? `第 ${dayObj.day} 天`
                        : lang === "de"
                        ? `TAG 0${dayObj.day}`
                        : `DAY 0${dayObj.day}`}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#78716C]">
                      {dMeta.shortDate}
                    </span>
                    {dWeather && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FAF7F2] px-2 py-0.5 font-mono-num text-[10px] text-[#57514A]">
                        {getWeatherEmoji(dWeather.condition)}
                        {dWeather.tempMax !== null ? `${dWeather.tempMax}°` : ""}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-xs font-semibold text-[#1C1917]">
                    {dayObj.theme}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToDay(dayObj.day)}
                  className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#EAE3D8] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                >
                  <span>{lang === "zh" ? "详情" : lang === "de" ? "Details" : "Open"}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>

              {/* Compact Daily Stats Row */}
              <div className="flex flex-wrap items-center gap-1.5 py-2.5 text-[10px] text-[#6B645C]">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-num ${
                    pacing.level === "intense"
                      ? "bg-[#FDF2F0] text-[#B63A24]"
                      : "bg-[#F5F2EC] text-[#57514A]"
                  }`}
                >
                  <Footprints className="h-2.5 w-2.5" />
                  ~{pacing.estimatedSteps.toLocaleString()} · {pacingLabel(pacing.level)}
                </span>
                <span className="rounded-full bg-[#F5F2EC] px-2 py-0.5 font-mono-num">
                  {formatMoney(pacing.totalTicketCost, currency)}
                </span>
                {closedCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FDF2F0] px-2 py-0.5 font-medium text-[#B63A24]">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    {lang === "zh"
                      ? `${closedCount} 处闭馆预警`
                      : lang === "de"
                      ? `${closedCount}× geschlossen`
                      : `${closedCount} closed alert`}
                  </span>
                )}
                {!pacing.hasFoodStop && dayObj.stops.length >= 3 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FEF7EA] px-2 py-0.5 text-[#9B6318]">
                    <Utensils className="h-2.5 w-2.5" />
                    {lang === "zh" ? "缺美食站" : lang === "de" ? "Kein Essen" : "No meal stop"}
                  </span>
                )}
              </div>

              {/* Draggable Stop List */}
              <div className="flex-1 space-y-2 pt-1">
                {dayObj.stops.map((stop, idx) => {
                  const isChecked = checkedIds.has(stop.id);
                  const advisory = getLandmarkAdvisory(stop, dMeta.weekday, lang);
                  return (
                    <div
                      key={stop.id}
                      draggable
                      onDragStart={() => setDragging({ fromDay: dayObj.day, stopId: stop.id })}
                      onDragEnd={() => {
                        setDragging(null);
                        setDropTargetDay(null);
                      }}
                      onClick={() => onSelectStopOnMap(stop.id, dayObj.day)}
                      className={`group flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition cursor-grab active:cursor-grabbing ${
                        advisory.isClosedOnDate
                          ? "border-[#F2C7BF] bg-[#FDF6F5]"
                          : isChecked
                          ? "border-[#D7E3D9] bg-[#F6FAF7] opacity-75"
                          : "border-[#EFE9DF] bg-[#FAF7F2]/65 hover:border-[#C86D51] hover:bg-white"
                      }`}
                    >
                      <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#C6BCB0] group-hover:text-[#1C1917]" />
                      <span className="font-mono-num text-[11px] font-semibold text-[#C86D51] shrink-0">
                        {stop.time}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-xs font-medium ${
                            isChecked ? "line-through text-[#78716C]" : "text-[#1C1917]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}. {stop.title}
                        </p>
                      </div>
                      {isChecked ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#586F5B]" />
                      ) : (
                        <span className="shrink-0 font-mono-num text-[10px] text-[#8C8378]">
                          {stop.duration}
                        </span>
                      )}
                    </div>
                  );
                })}

                {isDropHere && (
                  <div className="rounded-2xl border-2 border-dashed border-[#C86D51]/60 bg-[#FDF7F4] py-3 text-center text-[11px] font-medium text-[#C86D51]">
                    {lang === "zh"
                      ? `松手移入第 ${dayObj.day} 天`
                      : lang === "de"
                      ? `Hier ablegen für Tag 0${dayObj.day}`
                      : `Drop here to move to Day 0${dayObj.day}`}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-[#F5F0E8] flex items-center justify-between text-[10px] text-[#9A9186]">
                <span>
                  {dayObj.stops.length} {t.stopsCountSuffix}
                </span>
                <span>{pacing.totalRouteKm} km</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
