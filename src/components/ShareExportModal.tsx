"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarPlus,
  Check,
  Copy,
  Download,
  FileJson,
  Image as ImageIcon,
  Link2,
  Loader2,
  MapPin,
  Printer,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { Lang, TripPlan } from "@/types/trip";
import { I18N } from "@/lib/i18n";
import { CurrencyCode, formatMoney } from "@/lib/currency";
import {
  downloadTextFile,
  formatTripAsMarkdown,
  formatTripAsSocialCaption,
} from "@/lib/export-utils";
import { buildShareableTripUrl, downloadTripJson } from "@/lib/trip-share";
import { downloadTripIcs } from "@/lib/ics-export";
import { PosterFormat, renderTripPosterDataUrl } from "@/lib/poster-renderer";

interface ShareExportModalProps {
  open: boolean;
  onClose: () => void;
  trip: TripPlan;
  lang: Lang;
  currency: CurrencyCode;
}

export function ShareExportModal({
  open,
  onClose,
  trip,
  lang,
  currency,
}: ShareExportModalProps) {
  const t = I18N[lang];
  const [copiedType, setCopiedType] = useState<"social" | "md" | "link" | null>(null);
  const [generatedShareUrl, setGeneratedShareUrl] = useState<string | null>(null);
  const [posterFormat, setPosterFormat] = useState<PosterFormat>("long");
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setPosterLoading(true);
    renderTripPosterDataUrl(trip, lang, currency, posterFormat)
      .then((url) => {
        if (!cancelled) setPosterUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPosterUrl(null);
      })
      .finally(() => {
        if (!cancelled) setPosterLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, trip, lang, currency, posterFormat]);

  if (!open) return null;

  const copyTextSafely = async (text: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // fall through to textarea fallback
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      // ignore
    }
    document.body.removeChild(ta);
  };

  const handleCopyLink = async () => {
    const shareUrl = await buildShareableTripUrl(trip);
    setGeneratedShareUrl(shareUrl);
    await copyTextSafely(shareUrl);
    setCopiedType("link");
    setTimeout(() => setCopiedType(null), 2600);
  };

  const handleDownloadPoster = async () => {
    const dataUrl = posterUrl || (await renderTripPosterDataUrl(trip, lang, currency, posterFormat));
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `Roamance-${trip.destination}-${posterFormat === "long" ? "Poster" : "Polaroid"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopySocial = async () => {
    const caption = formatTripAsSocialCaption(trip, lang);
    await copyTextSafely(caption);
    setCopiedType("social");
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handleDownloadMd = () => {
    const md = formatTripAsMarkdown(trip, lang);
    downloadTextFile(`Roamance-${trip.destination}-${trip.daysCount}D.md`, md);
  };

  const handleCopyMd = async () => {
    const md = formatTripAsMarkdown(trip, lang);
    await copyTextSafely(md);
    setCopiedType("md");
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
      <div className="absolute inset-0 bg-[#1C1917]/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[32px] border border-[#EAE3D8] bg-[#FAF7F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE3D8] bg-white/85 px-6 py-4">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-[#C86D51]" />
            <h3 className="text-base font-semibold text-[#1C1917]">{t.shareTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE3D8] bg-white text-[#6B645C] hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 overflow-y-auto p-6">
          {/* Left: High-Res Magazine PNG Poster Preview */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                <ImageIcon className="h-3.5 w-3.5 text-[#C86D51]" />
                {lang === "zh"
                  ? "小红书杂志风 PNG 海报"
                  : lang === "de"
                  ? "Magazin-Poster (PNG)"
                  : "Editorial PNG Poster"}
              </span>
              <div className="inline-flex rounded-full border border-[#EAE3D8] bg-white p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPosterFormat("long")}
                  className={`rounded-full px-2.5 py-0.5 font-medium transition cursor-pointer ${
                    posterFormat === "long"
                      ? "bg-[#1C1917] text-white"
                      : "text-[#6B645C] hover:text-[#1C1917]"
                  }`}
                >
                  {lang === "zh" ? "长图攻略" : lang === "de" ? "Langposter" : "Long Poster"}
                </button>
                <button
                  type="button"
                  onClick={() => setPosterFormat("polaroid")}
                  className={`rounded-full px-2.5 py-0.5 font-medium transition cursor-pointer ${
                    posterFormat === "polaroid"
                      ? "bg-[#1C1917] text-white"
                      : "text-[#6B645C] hover:text-[#1C1917]"
                  }`}
                >
                  {lang === "zh" ? "拍立得封面" : lang === "de" ? "Polaroid" : "Polaroid"}
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#EAE3D8] bg-white p-2 shadow-[0_12px_32px_rgba(28,25,23,0.08)]">
              {posterLoading ? (
                <div className="flex h-[360px] flex-col items-center justify-center gap-2 text-xs text-[#8C8378]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#C86D51]" />
                  <span>
                    {lang === "zh"
                      ? "正在高清渲染杂志海报…"
                      : lang === "de"
                      ? "Rendere HD-Poster…"
                      : "Rendering HD editorial poster…"}
                  </span>
                </div>
              ) : posterUrl ? (
                <div className="max-h-[380px] overflow-y-auto rounded-xl">
                  <img
                    src={posterUrl}
                    alt={`${trip.title} Poster`}
                    className="w-full h-auto rounded-xl"
                  />
                </div>
              ) : (
                <div className="p-4 space-y-2 text-xs text-[#6B645C]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#C86D51]" />
                      {trip.destination}
                    </span>
                    <span className="font-mono-num font-semibold text-[#1C1917]">
                      {formatMoney(trip.totalBudget, currency)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={posterLoading}
              onClick={handleDownloadPoster}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C86D51] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#B25A3F] transition disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {lang === "zh"
                ? `一键下载高清 ${posterFormat === "long" ? "小红书长图" : "拍立得卡片"} (PNG)`
                : lang === "de"
                ? `HD-${posterFormat === "long" ? "Langposter" : "Polaroid"} laden (PNG)`
                : `Download HD ${posterFormat === "long" ? "Magazine Poster" : "Polaroid"} (PNG)`}
            </button>
          </div>

          {/* Right: Interactive Link Share + Social Copy + Exports */}
          <div className="md:col-span-6 flex flex-col justify-between space-y-3.5">
            <div className="space-y-3">
              {/* Interactive Shareable Trip Link for Travel Companions */}
              <div className="rounded-2xl border border-[#DFD2C2] bg-[#FFFBF7] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                  <Link2 className="h-3.5 w-3.5 text-[#C86D51]" />
                  {lang === "zh"
                    ? "同行旅伴 · 一键交互行程链接"
                    : lang === "de"
                    ? "Interaktiver Reise-Link für Mitreisende"
                    : "Shareable Interactive Trip Link"}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                  {lang === "zh"
                    ? "把完整路线、地图点位、酒店锚点与预算压缩成一条链接，发给对象或闺蜜点开即可同步查看和继续微调。"
                    : lang === "de"
                    ? "Teile Route, Karte, Hotel-Anker und Budget als kompakten Link – Freunde können direkt weiterplanen."
                    : "Encode your complete route, map pins, hotel anchor, and budget into one URL so companions can open & co-edit instantly."}
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
                >
                  {copiedType === "link" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {lang === "zh"
                        ? "已复制行程分享链接！"
                        : lang === "de"
                        ? "Reise-Link kopiert!"
                        : "Shareable Link Copied!"}
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      {lang === "zh"
                        ? "复制可交互行程链接"
                        : lang === "de"
                        ? "Interaktiven Link kopieren"
                        : "Copy Interactive Trip Link"}
                    </>
                  )}
                </button>
                {generatedShareUrl && (
                  <input
                    type="text"
                    readOnly
                    value={generatedShareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="mt-2 w-full rounded-xl border border-[#EAE3D8] bg-white px-3 py-1.5 font-mono-num text-[10px] text-[#6B645C] outline-none"
                  />
                )}
              </div>

              {/* Social Caption */}
              <div className="rounded-2xl border border-[#EAE3D8] bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C86D51]" />
                  {t.shareSocialTitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#78716C]">{t.shareSocialDesc}</p>
                <button
                  type="button"
                  onClick={handleCopySocial}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#1C1917] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition cursor-pointer"
                >
                  {copiedType === "social" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {t.shareCopiedSocial}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.shareCopySocial}
                    </>
                  )}
                </button>
              </div>

              {/* File & Mobile Calendar Exports Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => downloadTripIcs(trip, lang)}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#C86D51]/45 bg-[#FFFBF7] p-3 text-[11px] font-semibold text-[#C86D51] hover:bg-[#C86D51] hover:text-white transition cursor-pointer"
                  title="Apple Calendar / Google Calendar / Outlook (.ics)"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>{lang === "zh" ? "手机日历" : lang === "de" ? "Kalender" : "Calendar"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMd}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#EAE3D8] bg-white p-3 text-[11px] font-medium text-[#1C1917] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTripJson(trip)}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#EAE3D8] bg-white p-3 text-[11px] font-medium text-[#1C1917] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                >
                  <FileJson className="h-4 w-4" />
                  <span>{lang === "zh" ? "行程文件" : "JSON"}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#EAE3D8] bg-white p-3 text-[11px] font-medium text-[#1C1917] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>{lang === "zh" ? "打印 PDF" : "PDF"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyMd}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#EAE3D8] bg-[#FAF7F2] px-4 py-2 text-xs text-[#6B645C] hover:bg-white hover:text-[#1C1917] transition cursor-pointer"
              >
                {copiedType === "md" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#586F5B]" />
                    {t.shareCopiedMd}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.shareCopyMd}
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] text-[#9A9186] text-center">{t.sharePrintHint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
