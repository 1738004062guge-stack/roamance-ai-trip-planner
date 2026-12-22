"use client";

import React, { useRef } from "react";
import { Bookmark, MapPin, Trash2, X, Sparkles, ArrowUpRight, Upload } from "lucide-react";
import { Lang, TripPlan } from "@/types/trip";
import { I18N } from "@/lib/i18n";
import { CurrencyCode, formatMoney } from "@/lib/currency";

interface SavedTripsDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  currency: CurrencyCode;
  trips: TripPlan[];
  activeTripId?: string;
  onSelectTrip: (trip: TripPlan) => void;
  onDeleteTrip: (id: string) => void;
  onImportTrip?: (trip: TripPlan) => void;
}

export function SavedTripsDrawer({
  open,
  onClose,
  lang,
  currency,
  trips,
  activeTripId,
  onSelectTrip,
  onDeleteTrip,
  onImportTrip,
}: SavedTripsDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  if (!open) return null;
  const t = I18N[lang];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportTrip) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "")) as TripPlan;
        if (parsed && parsed.destination && Array.isArray(parsed.days)) {
          onImportTrip(parsed);
          onClose();
        }
      } catch {
        // ignore invalid file
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="absolute inset-0 bg-[#1C1917]/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl border-l border-[#EAE3D8]">
        <div className="flex items-center justify-between border-b border-[#EAE3D8] px-6 py-5 bg-white/70 backdrop-blur-md">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#9A9186]">
              {t.drawerEyebrow}
            </p>
            <h2 className="mt-0.5 text-lg font-semibold text-[#1C1917] flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#C86D51]" />
              {t.drawerTitle}
              <span className="ml-1 rounded-full bg-[#F2ECE3] px-2 py-0.5 text-xs font-mono-num text-[#6B645C]">
                {trips.length}
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {onImportTrip && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.roamance.json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#EAE3D8] bg-white px-3 py-1.5 text-[11px] font-medium text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                >
                  <Upload className="h-3 w-3" />
                  <span>{lang === "zh" ? "导入行程" : lang === "de" ? "Import" : "Import"}</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D8] bg-white text-[#6B645C] hover:bg-[#F2ECE3] hover:text-[#1C1917] transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCD3C6] bg-white/60 px-6 py-16 text-center">
              <Sparkles className="h-7 w-7 text-[#C86D51] mb-3" />
              <p className="text-sm font-medium text-[#1C1917]">{t.drawerEmptyTitle}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#78716C]">
                {t.drawerEmptyDesc}
              </p>
            </div>
          ) : (
            trips.map((trip) => {
              const isActive = trip.id === activeTripId;
              return (
                <div
                  key={trip.id}
                  onClick={() => {
                    onSelectTrip(trip);
                    onClose();
                  }}
                  className={`group relative overflow-hidden rounded-2xl border bg-white p-3 transition-all cursor-pointer ${
                    isActive
                      ? "border-[#C86D51] ring-2 ring-[#C86D51]/15 shadow-md"
                      : "border-[#EAE3D8] hover:border-[#D4C8B8] hover:shadow-md"
                  }`}
                >
                  <div className="flex gap-3.5">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F2ECE3]">
                      <img
                        src={trip.coverImage}
                        alt={trip.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#1C1917]/75 px-2 py-0.5 text-[10px] font-mono-num text-white backdrop-blur-xs">
                        {trip.daysCount}{t.dayUnit}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-[#1C1917] group-hover:text-[#C86D51] transition-colors">
                            {trip.title}
                          </h3>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9A9186] group-hover:text-[#C86D51] transition-colors" />
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#78716C]">
                          <MapPin className="h-3 w-3 text-[#C86D51]" />
                          {trip.destination} · {trip.travelers}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="font-mono-num text-xs font-medium text-[#1C1917]">
                          {formatMoney(trip.totalBudget, currency)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTrip(trip.id);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#9A9186] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
