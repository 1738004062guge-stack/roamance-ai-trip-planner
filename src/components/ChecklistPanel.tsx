"use client";

import React, { useState } from "react";
import {
  BedDouble,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Plane,
  ShieldCheck,
  Shirt,
  Camera,
  Sparkles,
  CalendarCheck,
  Plus,
  Trash2,
} from "lucide-react";
import { ChecklistItem, Lang, TripPlan, TripTravelVault } from "@/types/trip";
import { I18N } from "@/lib/i18n";

interface ChecklistPanelProps {
  trip: TripPlan;
  lang: Lang;
  onUpdateChecklist: (items: ChecklistItem[]) => void;
  onUpdateTravelVault?: (vault: TripTravelVault) => void;
}

const CHECKLIST_ICONS: Record<ChecklistItem["category"], React.ReactNode> = {
  docs: <FileText className="h-3.5 w-3.5" />,
  booking: <CalendarCheck className="h-3.5 w-3.5" />,
  outfit: <Shirt className="h-3.5 w-3.5" />,
  camera: <Camera className="h-3.5 w-3.5" />,
  essentials: <Sparkles className="h-3.5 w-3.5" />,
};

export function ChecklistPanel({
  trip,
  lang,
  onUpdateChecklist,
  onUpdateTravelVault,
}: ChecklistPanelProps) {
  const t = I18N[lang];
  const [newLabel, setNewLabel] = useState("");
  const [newCategory, setNewCategory] = useState<ChecklistItem["category"]>("essentials");
  const [vaultOpen, setVaultOpen] = useState(true);

  const vault = trip.travelVault || {};
  const filledVaultCount = [
    vault.outboundFlight,
    vault.returnFlight,
    vault.hotelBookingRef,
    vault.emergencyNote,
  ].filter((v) => Boolean(v && v.trim())).length;

  const updateVaultField = (field: keyof TripTravelVault, value: string) => {
    if (!onUpdateTravelVault) return;
    onUpdateTravelVault({
      ...vault,
      [field]: value,
    });
  };

  const doneCount = trip.checklist.filter((c) => c.checked).length;
  const totalCount = trip.checklist.length;
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const toggleItem = (id: string) => {
    onUpdateChecklist(
      trip.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    onUpdateChecklist(trip.checklist.filter((item) => item.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    onUpdateChecklist([
      ...trip.checklist,
      {
        id: `chk-${Date.now()}`,
        category: newCategory,
        label: newLabel.trim(),
        checked: false,
      },
    ]);
    setNewLabel("");
  };

  return (
    <div className="space-y-5">
      {/* Collapsible Offline Flight & Hotel Confirmation Vault Card */}
      {onUpdateTravelVault && (
        <div className="rounded-3xl border border-[#DFD3C3] bg-[#FFFBF7] p-5 shadow-[0_8px_26px_rgba(38,30,22,0.03)]">
          <button
            type="button"
            onClick={() => setVaultOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1C1917] text-[#FAF7F2]">
                <Plane className="h-4 w-4 text-[#F1B8A5]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#1C1917]">
                    {lang === "zh"
                      ? "机酒核心凭证离线收纳卡"
                      : lang === "de"
                      ? "Offline-Flug- & Hotel-Tresor"
                      : "Offline Flight & Hotel Vault"}
                  </h3>
                  <span className="rounded-full bg-[#F2ECE3] px-2 py-0.5 font-mono-num text-[10px] font-medium text-[#6B645C]">
                    {filledVaultCount}/4
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#78716C]">
                  {filledVaultCount > 0 && !vaultOpen
                    ? [vault.outboundFlight, vault.hotelBookingRef].filter(Boolean).join(" · ")
                    : lang === "zh"
                    ? "记录航班号、航站楼与酒店确认号，纯本地离线保存，没网过海关也能秒查"
                    : lang === "de"
                    ? "Flugnummern, Hotel-Buchungscodes & Notizen lokal offline speichern"
                    : "Keep flight numbers, terminals, and hotel booking codes saved offline on device"}
                </p>
              </div>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAE3D8] bg-white text-[#6B645C]">
              {vaultOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {vaultOpen && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#EFE7DB]">
              <div className="rounded-2xl border border-[#EAE3D8] bg-white px-3.5 py-2.5 focus-within:border-[#C86D51] transition">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#8C8378]">
                  <Plane className="h-3 w-3 text-[#C86D51]" />
                  {lang === "zh"
                    ? "去程航班 / 高铁车次"
                    : lang === "de"
                    ? "Hinflug / Zugverbindung"
                    : "Outbound Flight / Train"}
                </label>
                <input
                  type="text"
                  value={vault.outboundFlight || ""}
                  onChange={(e) => updateVaultField("outboundFlight", e.target.value)}
                  placeholder={
                    lang === "zh"
                      ? "如：CA933 · 08:35 首都 T3 → 13:10"
                      : lang === "de"
                      ? "z. B. LH721 · 09:40 Terminal 2"
                      : "e.g. CA933 · 08:35 T3 → 13:10"
                  }
                  className="mt-1 w-full bg-transparent text-xs font-medium text-[#1C1917] placeholder:text-[#B5ACA0] outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#EAE3D8] bg-white px-3.5 py-2.5 focus-within:border-[#C86D51] transition">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#8C8378]">
                  <Plane className="h-3 w-3 text-[#586F5B] rotate-180" />
                  {lang === "zh"
                    ? "返程航班 / 高铁车次"
                    : lang === "de"
                    ? "Rückflug / Rückfahrt"
                    : "Return Flight / Train"}
                </label>
                <input
                  type="text"
                  value={vault.returnFlight || ""}
                  onChange={(e) => updateVaultField("returnFlight", e.target.value)}
                  placeholder={
                    lang === "zh"
                      ? "如：CA934 · 19:20 返程（提前 3h 值机）"
                      : lang === "de"
                      ? "z. B. LH722 · 19:20 Rückflug"
                      : "e.g. CA934 · 19:20 Return"
                  }
                  className="mt-1 w-full bg-transparent text-xs font-medium text-[#1C1917] placeholder:text-[#B5ACA0] outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#EAE3D8] bg-white px-3.5 py-2.5 focus-within:border-[#C86D51] transition">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#8C8378]">
                  <BedDouble className="h-3 w-3 text-[#C86D51]" />
                  {lang === "zh"
                    ? "酒店确认号 · 入住 / 退房时间"
                    : lang === "de"
                    ? "Hotel-Buchungscode & Check-in"
                    : "Hotel Booking Ref & Check-in/out"}
                </label>
                <input
                  type="text"
                  value={vault.hotelBookingRef || ""}
                  onChange={(e) => updateVaultField("hotelBookingRef", e.target.value)}
                  placeholder={
                    trip.hotel?.name
                      ? `${trip.hotel.name} · #HTL-88201 · 15:00 入住`
                      : lang === "zh"
                      ? "如：确认号 #HTL-88201 · 15:00 入住 / 11:00 退房"
                      : lang === "de"
                      ? "z. B. Code #HTL-88201 · Check-in 15:00"
                      : "e.g. Ref #HTL-88201 · Check-in 15:00 / Out 11:00"
                  }
                  className="mt-1 w-full bg-transparent text-xs font-medium text-[#1C1917] placeholder:text-[#B5ACA0] outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#EAE3D8] bg-white px-3.5 py-2.5 focus-within:border-[#C86D51] transition">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#8C8378]">
                  <ShieldCheck className="h-3 w-3 text-[#586F5B]" />
                  {lang === "zh"
                    ? "保险单号 / 接机 / 紧急联系"
                    : lang === "de"
                    ? "Versicherung / Transfer / Notfall"
                    : "Insurance / Transfer / Emergency"}
                </label>
                <input
                  type="text"
                  value={vault.emergencyNote || ""}
                  onChange={(e) => updateVaultField("emergencyNote", e.target.value)}
                  placeholder={
                    lang === "zh"
                      ? "如：境外险保单号 / 接机司机电话 / 大使馆热线"
                      : lang === "de"
                      ? "z. B. Reiseversicherung / Flughafentransfer"
                      : "e.g. Travel policy # / Airport pickup contact"
                  }
                  className="mt-1 w-full bg-transparent text-xs font-medium text-[#1C1917] placeholder:text-[#B5ACA0] outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="rounded-3xl border border-[#EAE3D8] bg-white p-6 shadow-[0_8px_30px_rgba(38,30,22,0.03)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#9A9186]">
              {t.checklistEyebrow}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#1C1917]">{t.checklistTitle}</h3>
            <p className="mt-1 text-xs text-[#78716C]">{t.checklistSubtitle(trip.destination)}</p>
          </div>
          <div className="text-right">
            <span className="font-mono-num text-2xl font-semibold text-[#C86D51]">
              {progress}%
            </span>
            <p className="font-mono-num text-[11px] text-[#8C8378]">
              {doneCount} / {totalCount} {t.checklistDoneSuffix}
            </p>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F2ECE3]">
          <div
            className="h-full rounded-full bg-[#586F5B] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        {trip.checklist.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className={`group flex items-start justify-between gap-3 rounded-2xl border p-4 transition cursor-pointer ${
              item.checked
                ? "border-[#E3EBE4] bg-[#F5F8F5]/80"
                : "border-[#EAE3D8] bg-white hover:border-[#D4C8B8]"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <button
                type="button"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  item.checked
                    ? "border-[#586F5B] bg-[#586F5B] text-white"
                    : "border-[#D2C7B8] bg-white group-hover:border-[#C86D51]"
                }`}
              >
                {item.checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-medium transition ${
                      item.checked ? "text-[#8C8378] line-through" : "text-[#1C1917]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE3] px-2 py-0.5 text-[10px] text-[#6B645C]">
                    {CHECKLIST_ICONS[item.category] || CHECKLIST_ICONS.essentials}
                    {t.checklistCategories[item.category]}
                  </span>
                </div>
                {item.tip && <p className="mt-1 text-xs text-[#78716C]">{item.tip}</p>}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                deleteItem(item.id);
              }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#A8A095] opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-dashed border-[#D8CEC0] bg-[#FAF7F2]/80 p-4"
      >
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as ChecklistItem["category"])}
          className="rounded-xl border border-[#EAE3D8] bg-white px-3 py-2 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
        >
          {(Object.keys(t.checklistCategories) as Array<ChecklistItem["category"]>).map((cat) => (
            <option key={cat} value={cat}>
              {t.checklistCategories[cat]}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder={t.checklistAddPlaceholder}
          className="flex-1 rounded-xl border border-[#EAE3D8] bg-white px-3.5 py-2 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.checklistAddBtn}
        </button>
      </form>
    </div>
  );
}
