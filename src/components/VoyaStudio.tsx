"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BedDouble,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  CloudRain,
  Coffee,
  Compass,
  ExternalLink,
  Eye,
  Footprints,
  Globe,
  GripVertical,
  KeyRound,
  Landmark,
  LayoutGrid,
  Loader2,
  MapPin,
  MessageSquareHeart,
  Mountain,
  Navigation,
  Pencil,
  Plane,
  Plus,
  Redo2,
  RefreshCw,
  Route,
  Search,
  Share2,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Sun,
  Sunrise,
  Sunset,
  Ticket,
  TrainFront,
  Trash2,
  Umbrella,
  Undo2,
  Users,
  Wallet,
  Wand2,
  Utensils,
  X,
} from "lucide-react";
import { getCuratedTripBySlug, getCuratedTrips } from "@/data/curated-trips";
import {
  CITY_CATALOG,
  CityRegion,
  MULTI_CITY_PRESETS,
  searchCityCatalog,
} from "@/data/city-catalog";
import { I18N } from "@/lib/i18n";
import { scaleBudgetItems } from "@/lib/ai-engine";
import {
  CURRENCIES,
  CURRENCY_ORDER,
  CurrencyCode,
  convertFromCny,
  convertToCny,
  formatMoney,
} from "@/lib/currency";
import {
  computeDayPacing,
  computeTransitSegment,
  getDayDateMeta,
  getLandmarkAdvisory,
  isStopOutdoorExposed,
  optimizeDayRoute,
  retimeStopsForDay,
} from "@/lib/travel-intelligence";
import { formatDurationLabel } from "@/lib/real-world-places";
import { decodeTripFromHash } from "@/lib/trip-share";
import type { PlaceSearchResult } from "@/app/api/search-place/route";
import {
  DayWeatherIntel,
  getStopPhotoLightHighlight,
  getWeatherAdviceText,
  getWeatherEmoji,
  getWeatherLabel,
} from "@/lib/weather-intel";
import {
  BudgetItem,
  ChatMessage,
  ChecklistItem,
  Lang,
  StopCategory,
  TripHotel,
  TripPlan,
  TripStop,
  TripTravelVault,
} from "@/types/trip";
import { BudgetPanel } from "./BudgetPanel";
import { ChecklistPanel } from "./ChecklistPanel";
import { AiChatCopilot } from "./AiChatCopilot";
import { ShareExportModal } from "./ShareExportModal";
import { SavedTripsDrawer } from "./SavedTripsDrawer";
import { ApiSettingsModal, CustomApiConfig } from "./ApiSettingsModal";
import { LandmarkPhoto } from "./LandmarkPhoto";
import { OverviewBoard } from "./OverviewBoard";

const TripMap = dynamic(() => import("./TripMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] lg:h-[calc(100vh-120px)] w-full flex-col items-center justify-center rounded-[28px] border border-[#EAE3D8] bg-[#EFEAE2] text-[#78716C]">
      <Compass className="h-7 w-7 animate-spin text-[#C86D51] mb-2" />
      <p className="text-xs">Loading map…</p>
    </div>
  ),
});

const STORAGE_TRIPS_KEY = "roamance_saved_trips_v1";
const STORAGE_API_KEY = "roamance_custom_api_v1";
const STORAGE_LANG_KEY = "roamance_lang_v1";
const STORAGE_CURRENCY_KEY = "roamance_currency_v1";

const CATEGORY_ICON_STYLE: Record<
  StopCategory,
  { icon: React.ReactNode; badgeClass: string }
> = {
  sight: { icon: <Landmark className="h-3 w-3" />, badgeClass: "bg-[#F8ECE8] text-[#C86D51]" },
  museum: { icon: <Camera className="h-3 w-3" />, badgeClass: "bg-[#F2EEF5] text-[#6B5B7B]" },
  food: { icon: <Utensils className="h-3 w-3" />, badgeClass: "bg-[#F6EFE6] text-[#8A5A3B]" },
  walk: { icon: <Footprints className="h-3 w-3" />, badgeClass: "bg-[#EFECE8] text-[#57514A]" },
  nature: { icon: <Mountain className="h-3 w-3" />, badgeClass: "bg-[#EDF2EE] text-[#586F5B]" },
  shop: { icon: <ShoppingBag className="h-3 w-3" />, badgeClass: "bg-[#F5EFEA] text-[#7A5E4B]" },
  cafe: { icon: <Coffee className="h-3 w-3" />, badgeClass: "bg-[#F6EFE6] text-[#8A5A3B]" },
};

function nowTimeString() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function getDefaultStartDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function VoyaStudio() {
  // Language & multi-currency state
  const [lang, setLang] = useState<Lang>("zh");
  const [currency, setCurrency] = useState<CurrencyCode>("CNY");
  const t = I18N[lang];
  const curMeta = CURRENCIES[currency];

  // Planner inputs
  const [prompt, setPrompt] = useState("");
  const [destination, setDestination] = useState("");
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);
  const [catalogRegion, setCatalogRegion] = useState<"all" | CityRegion>("all");
  const [plannerMode, setPlannerMode] = useState<"single" | "multi">("single");
  const [multiLegs, setMultiLegs] = useState<Array<{ destination: string; days: number }>>([
    { destination: "维也纳", days: 2 },
    { destination: "布达佩斯", days: 2 },
  ]);
  const [days, setDays] = useState(3);
  const [startDate, setStartDate] = useState<string>(getDefaultStartDate);
  const [customBudgetInput, setCustomBudgetInput] = useState("8000");
  const [travelers, setTravelers] = useState(I18N.zh.travelerOptions[0]);
  const [selectedVibeIds, setSelectedVibeIds] = useState<string[]>([
    "classic",
    "photo",
    "food",
  ]);

  // Workspace state
  const [activeTrip, setActiveTrip] = useState<TripPlan | null>(null);
  const [undoStack, setUndoStack] = useState<TripPlan[]>([]);
  const [redoStack, setRedoStack] = useState<TripPlan[]>([]);
  const [activeTab, setActiveTab] = useState<"itinerary" | "overview" | "budget" | "checklist" | "chat">("itinerary");
  const [activeDay, setActiveDay] = useState(1);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState(0);

  // Inline Stop Editor state
  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editCostDisplay, setEditCostDisplay] = useState("");
  const [editNote, setEditNote] = useState("");

  // New interactive controls: Hotel Anchor, Manual Place Add, On-Trip Check-in Mode, Meal Guard
  const [hotelPanelOpen, setHotelPanelOpen] = useState(false);
  const [hotelQuery, setHotelQuery] = useState("");
  const [hotelResults, setHotelResults] = useState<PlaceSearchResult[]>([]);
  const [hotelSearching, setHotelSearching] = useState(false);

  const [addStopOpen, setAddStopOpen] = useState(false);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<PlaceSearchResult[]>([]);
  const [placeSearching, setPlaceSearching] = useState(false);

  const [onTripMode, setOnTripMode] = useState(false);
  const [readerMode, setReaderMode] = useState(false);
  const [dismissedAdvisoryDays, setDismissedAdvisoryDays] = useState<Record<number, boolean>>({});
  const [insertingMeal, setInsertingMeal] = useState(false);

  // Drag-and-drop, Swap Nearby, and Rainy-Day Mode states
  const [draggedStopId, setDraggedStopId] = useState<string | null>(null);
  const [dragOverStopId, setDragOverStopId] = useState<string | null>(null);
  const [swappingStopId, setSwappingStopId] = useState<string | null>(null);
  const [rainyLoading, setRainyLoading] = useState(false);
  const [sunnyBackups, setSunnyBackups] = useState<Record<number, TripStop[]>>({});
  const [weatherByDay, setWeatherByDay] = useState<Record<number, DayWeatherIntel>>({});
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Saved trips & modals
  const [savedTrips, setSavedTrips] = useState<TripPlan[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [apiConfig, setApiConfig] = useState<CustomApiConfig>({
    apiKey: "",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  });

  // Chat copilot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [quickInlineAsk, setQuickInlineAsk] = useState("");

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);

  const curatedTrips = useMemo(() => getCuratedTrips(lang), [lang]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Load persisted data on mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_LANG_KEY) as Lang | null;
      if (savedLang && (savedLang === "zh" || savedLang === "en" || savedLang === "de")) {
        setLang(savedLang);
        setTravelers(I18N[savedLang].travelerOptions[0]);
      }
      const savedCur = localStorage.getItem(STORAGE_CURRENCY_KEY) as CurrencyCode | null;
      if (savedCur && CURRENCY_ORDER.includes(savedCur)) {
        setCurrency(savedCur);
        setCustomBudgetInput(String(convertFromCny(8000, savedCur)));
      }
      const rawTrips = localStorage.getItem(STORAGE_TRIPS_KEY);
      if (rawTrips) {
        const parsed = JSON.parse(rawTrips) as TripPlan[];
        if (Array.isArray(parsed)) setSavedTrips(parsed);
      }
      const rawApi = localStorage.getItem(STORAGE_API_KEY);
      if (rawApi) {
        const parsedApi = JSON.parse(rawApi) as CustomApiConfig;
        setApiConfig((prev) => ({ ...prev, ...parsedApi }));
      }
    } catch {
      // ignore storage errors
    }

    // Register lightweight PWA service worker for offline shell caching
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    // Check if opened via an interactive shared trip link (`#trip=...`)
    if (typeof window !== "undefined" && window.location.hash.includes("trip=")) {
      decodeTripFromHash(window.location.hash).then((sharedTrip) => {
        if (!sharedTrip) return;
        setLang(sharedTrip.lang || "zh");
        setActiveTrip(sharedTrip);
        setActiveDay(sharedTrip.days[0]?.day || 1);
        setActiveTab("itinerary");
        setChatMessages([
          {
            id: `welcome-shared-${Date.now()}`,
            role: "assistant",
            content: I18N[sharedTrip.lang || "zh"].chatWelcome(sharedTrip.title),
            timestamp: nowTimeString(),
          },
        ]);
        window.history.replaceState(null, "", window.location.pathname);
        showToast(
          sharedTrip.lang === "en"
            ? "Opened shared Roamance itinerary ✨"
            : sharedTrip.lang === "de"
            ? "Geteilte Roamance-Reise geöffnet ✨"
            : "已打开好友分享的 Roamance 行程 ✨"
        );
      });
    }
  }, [showToast]);

  const handleSwitchCurrency = (nextCur: CurrencyCode) => {
    const currentCny = convertToCny(
      Number(customBudgetInput.replace(/[^\d]/g, "")) || 8000,
      currency
    );
    setCurrency(nextCur);
    setCustomBudgetInput(String(convertFromCny(currentCny, nextCur)));
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, nextCur);
    } catch {
      // ignore
    }
  };

  // Switch language seamlessly across both curated and dynamically generated trips
  const handleSwitchLang = async (nextLang: Lang) => {
    setLang(nextLang);
    setTravelers(I18N[nextLang].travelerOptions[0]);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    } catch {
      // ignore
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = nextLang === "zh" ? "zh-CN" : nextLang;
    }

    if (!activeTrip) return;

    if (activeTrip.slug) {
      const localized = getCuratedTripBySlug(activeTrip.slug, nextLang);
      if (localized) {
        const preservedBudget = scaleBudgetItems(localized.budgetBreakdown, activeTrip.targetBudget);
        const total = preservedBudget.reduce((s, i) => s + i.amount, 0);
        setActiveTrip({
          ...localized,
          id: activeTrip.id,
          startDate: activeTrip.startDate || startDate,
          targetBudget: activeTrip.targetBudget,
          budgetBreakdown: preservedBudget,
          totalBudget: total,
        });
        setSunnyBackups({});
        setChatMessages([
          {
            id: `welcome-${localized.id}-${Date.now()}`,
            role: "assistant",
            content: I18N[nextLang].chatWelcome(localized.title),
            timestamp: nowTimeString(),
          },
        ]);
      }
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activeTrip.destination,
          destination: activeTrip.destination,
          days: activeTrip.daysCount,
          customBudget: activeTrip.targetBudget,
          travelers: I18N[nextLang].travelerOptions[0],
          lang: nextLang,
          customApi: apiConfig.apiKey ? apiConfig : undefined,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { trip: TripPlan };
        setActiveTrip({
          ...data.trip,
          id: activeTrip.id,
          startDate: activeTrip.startDate || startDate,
        });
        setActiveDay(1);
        setSelectedStopId(null);
        setSunnyBackups({});
        setChatMessages([
          {
            id: `welcome-${data.trip.id}-${Date.now()}`,
            role: "assistant",
            content: I18N[nextLang].chatWelcome(data.trip.title),
            timestamp: nowTimeString(),
          },
        ]);
      }
    } catch {
      // ignore transient error
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!isGenerating) return;
    const timer = setInterval(() => {
      setLoadingPhase((p) => (p + 1) % t.loadingPhases.length);
    }, 1100);
    return () => clearInterval(timer);
  }, [isGenerating, t.loadingPhases.length]);

  const persistSavedTrips = useCallback((next: TripPlan[]) => {
    setSavedTrips(next);
    try {
      localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const isCurrentTripSaved = useMemo(() => {
    if (!activeTrip) return false;
    return savedTrips.some((trip) => trip.id === activeTrip.id);
  }, [activeTrip, savedTrips]);

  const syncSavedIfPresent = useCallback((next: TripPlan) => {
    setSavedTrips((currentSaved) => {
      if (!currentSaved.some((trip) => trip.id === next.id)) return currentSaved;
      const synced = currentSaved.map((trip) => (trip.id === next.id ? next : trip));
      try {
        localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(synced));
      } catch {
        // ignore
      }
      return synced;
    });
  }, []);

  const updateActiveTrip = useCallback(
    (updater: (prev: TripPlan) => TripPlan, skipHistory = false) => {
      setActiveTrip((prev) => {
        if (!prev) return null;
        const next = updater(prev);
        if (!skipHistory) {
          setUndoStack((stack) => [...stack.slice(-24), prev]);
          setRedoStack([]);
        }
        syncSavedIfPresent(next);
        return next;
      });
    },
    [syncSavedIfPresent]
  );

  const handleUndo = useCallback(() => {
    if (!activeTrip || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r.slice(-24), activeTrip]);
    setActiveTrip(previous);
    syncSavedIfPresent(previous);
    setEditingStopId(null);
    showToast(lang === "en" ? "Undid last change ↩️" : lang === "de" ? "Rückgängig gemacht ↩️" : "已撤销上一步操作 ↩️");
  }, [activeTrip, undoStack, syncSavedIfPresent, showToast, lang]);

  const handleRedo = useCallback(() => {
    if (!activeTrip || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s.slice(-24), activeTrip]);
    setActiveTrip(next);
    syncSavedIfPresent(next);
    setEditingStopId(null);
    showToast(lang === "en" ? "Redid change ↪️" : lang === "de" ? "Wiederhergestellt ↪️" : "已重做该操作 ↪️");
  }, [activeTrip, redoStack, syncSavedIfPresent, showToast, lang]);

  // Keyboard shortcuts: Cmd/Ctrl+Z (Undo) & Cmd/Ctrl+Shift+Z (Redo)
  useEffect(() => {
    if (!activeTrip) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTrip, handleUndo, handleRedo]);

  const handleStartEditStop = (stop: TripStop) => {
    setEditingStopId(stop.id);
    setEditTime(stop.time);
    setEditDuration(stop.duration);
    setEditCostDisplay(String(convertFromCny(stop.estimatedCost || 0, currency)));
    setEditNote(stop.personalNote || "");
  };

  const handleSaveEditStop = (dayNum: number, stopId: string) => {
    const cleanTime = /^\d{2}:\d{2}$/.test(editTime.trim()) ? editTime.trim() : undefined;
    const cleanDur = editDuration.trim() || undefined;
    const parsedDisplay = Math.max(0, Number(editCostDisplay.replace(/[^\d]/g, "")) || 0);
    const costCny = convertToCny(parsedDisplay, currency);

    updateActiveTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.day === dayNum
          ? {
              ...d,
              stops: d.stops.map((s) =>
                s.id === stopId
                  ? {
                      ...s,
                      time: cleanTime || s.time,
                      duration: cleanDur || s.duration,
                      estimatedCost: costCny,
                      personalNote: editNote.trim() || undefined,
                    }
                  : s
              ),
            }
          : d
      ),
    }));
    setEditingStopId(null);
    showToast(
      lang === "en"
        ? "Saved stop details & note ✨"
        : lang === "de"
        ? "Station & Notiz gespeichert ✨"
        : "已保存该站时间、花费与备忘 ✨"
    );
  };

  const openTripWorkspace = useCallback(
    (trip: TripPlan) => {
      setActiveTrip({
        ...trip,
        startDate: trip.startDate || startDate,
      });
      setUndoStack([]);
      setRedoStack([]);
      setEditingStopId(null);
      setActiveDay(trip.days[0]?.day || 1);
      setSelectedStopId(null);
      setActiveTab("itinerary");
      setSunnyBackups({});
      setChatMessages([
        {
          id: `welcome-${trip.id}`,
          role: "assistant",
          content: I18N[lang].chatWelcome(trip.title),
          timestamp: nowTimeString(),
        },
      ]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [lang, startDate]
  );

  const toggleVibe = (id: string) => {
    setSelectedVibeIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const vibeLabels = t.vibeOptions
      .filter((v) => selectedVibeIds.includes(v.id))
      .map((v) => v.label);
    const parsedDisplayBudget = Number(customBudgetInput.replace(/[^\d]/g, "")) || 0;
    const parsedBudgetCny = Math.max(
      500,
      parsedDisplayBudget > 0 ? convertToCny(parsedDisplayBudget, currency) : 8000
    );

    const activeMultiLegs =
      plannerMode === "multi"
        ? multiLegs.filter((l) => l.destination.trim().length > 0)
        : [];
    const effectiveDays =
      activeMultiLegs.length >= 2
        ? activeMultiLegs.reduce((s, l) => s + l.days, 0)
        : days;

    const finalPrompt =
      prompt.trim() ||
      (activeMultiLegs.length >= 2
        ? activeMultiLegs.map((l) => `${l.destination} ${l.days}D`).join(" -> ")
        : destination.trim()
        ? `${destination.trim()} ${days}D, budget ¥${parsedBudgetCny}, ${vibeLabels.join(", ")}`
        : lang === "en"
        ? `Kyoto ${days} days iconic landmarks, budget ¥${parsedBudgetCny}`
        : lang === "de"
        ? `Kyoto ${days} Tage klassische Wahrzeichen, Budget ¥${parsedBudgetCny}`
        : `想去京都玩${days}天经典地标，预算${parsedBudgetCny}元`);

    setIsGenerating(true);
    setLoadingPhase(0);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          destination: activeMultiLegs.length >= 2 ? undefined : destination.trim() || undefined,
          days: effectiveDays,
          multiCities: activeMultiLegs.length >= 2 ? activeMultiLegs : undefined,
          customBudget: parsedBudgetCny,
          travelers,
          vibes: vibeLabels,
          lang,
          customApi: apiConfig.apiKey ? apiConfig : undefined,
        }),
      });
      if (!res.ok) throw new Error("Generate failed");
      const data = (await res.json()) as { trip: TripPlan };
      openTripWorkspace({ ...data.trip, startDate });
      showToast(data.trip.source === "ai" ? t.toasts.generatedAi : t.toasts.generatedCurated);
    } catch {
      showToast(t.toasts.generateError);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleSaveTrip = () => {
    if (!activeTrip) return;
    if (isCurrentTripSaved) {
      persistSavedTrips(savedTrips.filter((trip) => trip.id !== activeTrip.id));
      showToast(t.toasts.unsaved);
    } else {
      persistSavedTrips([activeTrip, ...savedTrips]);
      showToast(t.toasts.saved);
    }
  };

  const handleDeleteSavedTrip = (id: string) => {
    persistSavedTrips(savedTrips.filter((trip) => trip.id !== id));
    showToast(t.toasts.deletedTrip);
  };

  const handleUpdateBudget = (items: BudgetItem[], targetBudgetCny?: number) => {
    const total = items.reduce((s, i) => s + i.amount, 0);
    updateActiveTrip((prev) => ({
      ...prev,
      budgetBreakdown: items,
      totalBudget: total,
      targetBudget: targetBudgetCny ?? prev.targetBudget,
    }));
  };

  const handleAutoScaleBudget = (targetBudgetCny: number) => {
    updateActiveTrip((prev) => {
      const scaled = scaleBudgetItems(prev.budgetBreakdown, targetBudgetCny);
      const total = scaled.reduce((s, i) => s + i.amount, 0);
      return {
        ...prev,
        targetBudget: targetBudgetCny,
        budgetBreakdown: scaled,
        totalBudget: total,
      };
    });
    showToast(t.toasts.budgetScaled);
  };

  const handleUpdateChecklist = (items: ChecklistItem[]) => {
    updateActiveTrip((prev) => ({ ...prev, checklist: items }));
  };

  const handleUpdateTravelVault = (vault: TripTravelVault) => {
    updateActiveTrip((prev) => ({ ...prev, travelVault: vault }), true);
  };

  const handleDeleteStop = (dayNum: number, stopId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.day === dayNum
          ? { ...d, stops: retimeStopsForDay(d.stops.filter((s) => s.id !== stopId)) }
          : d
      ),
    }));
    if (selectedStopId === stopId) setSelectedStopId(null);
    showToast(t.toasts.removedStop);
  };

  // Reorder stops within a day (used by Drag-and-Drop and Up/Down buttons)
  const handleReorderStops = (dayNum: number, fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0) return;
    updateActiveTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) => {
        if (d.day !== dayNum || toIndex >= d.stops.length) return d;
        const copy = [...d.stops];
        const [moved] = copy.splice(fromIndex, 1);
        copy.splice(toIndex, 0, moved);
        return { ...d, stops: retimeStopsForDay(copy) };
      }),
    }));
    showToast(t.toasts.reordered);
  };

  // Move a stop to a different day (also used by Closed-Day 1-click "Move to Open Day"!)
  const handleMoveStopToDay = (fromDayNum: number, stopId: string, toDayNum: number) => {
    if (fromDayNum === toDayNum) return;
    updateActiveTrip((prev) => {
      let movedStop: TripStop | null = null;
      const withoutStop = prev.days.map((d) => {
        if (d.day !== fromDayNum) return d;
        const found = d.stops.find((s) => s.id === stopId);
        if (found) movedStop = found;
        return { ...d, stops: retimeStopsForDay(d.stops.filter((s) => s.id !== stopId)) };
      });
      if (!movedStop) return prev;
      return {
        ...prev,
        days: withoutStop.map((d) =>
          d.day === toDayNum
            ? { ...d, stops: retimeStopsForDay([...d.stops, movedStop!]) }
            : d
        ),
      };
    });
    showToast(t.toasts.movedToDay(toDayNum));
  };

  // Smart TSP Route Optimizer (minimizes backtracking while respecting morning/night anchors)
  const handleOptimizeDayRoute = (dayNum: number) => {
    if (!activeTrip) return;
    const dayObj = activeTrip.days.find((d) => d.day === dayNum);
    if (!dayObj || dayObj.stops.length <= 2) return;

    const { optimizedStops, savedKm, savedMinutes, changed } = optimizeDayRoute(
      dayObj.stops,
      activeTrip.hotel
    );
    if (!changed) {
      showToast(
        lang === "en"
          ? "Today's route is already super smooth with minimal backtracking ✨"
          : lang === "de"
          ? "Deine Route ist bereits optimal ohne Umwege geplant ✨"
          : "当前路线已经非常顺路，无需额外调整 ✨"
      );
      return;
    }

    updateActiveTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) => (d.day === dayNum ? { ...d, stops: optimizedStops } : d)),
    }));
    showToast(
      lang === "en"
        ? `Route optimized! Saved ~${savedKm} km & ~${savedMinutes} min transit ✨`
        : lang === "de"
        ? `Route optimiert! Spart ca. ${savedKm} km & ${savedMinutes} Min. ✨`
        : `已按顺路重排！为你节省约 ${savedKm} km 折返路程（约 ${savedMinutes} 分钟）✨`
    );
  };

  // Search Hotels or Custom Landmarks via `/api/search-place`
  const handleSearchHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !hotelQuery.trim() || hotelSearching) return;
    setHotelSearching(true);
    try {
      const params = new URLSearchParams({
        q: hotelQuery.trim(),
        city: activeTrip.destination,
        mode: "hotel",
        lang,
        lat: String(activeTrip.center.lat),
        lng: String(activeTrip.center.lng),
      });
      const res = await fetch(`/api/search-place?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { results?: PlaceSearchResult[] };
        setHotelResults(data.results || []);
      }
    } catch {
      setHotelResults([]);
    } finally {
      setHotelSearching(false);
    }
  };

  const handleSelectHotel = (hit: PlaceSearchResult) => {
    const hotel: TripHotel = {
      name: hit.name,
      address: hit.address,
      lat: hit.lat,
      lng: hit.lng,
    };
    updateActiveTrip((prev) => ({ ...prev, hotel }));
    setHotelPanelOpen(false);
    setHotelQuery("");
    setHotelResults([]);
    showToast(
      lang === "en"
        ? `Hotel anchor set to "${hotel.name}" — map & daily commute updated 🏨`
        : lang === "de"
        ? `Hotel-Anker gesetzt: „${hotel.name}“ – Karte & Wege aktualisiert 🏨`
        : `已设置酒店锚点「${hotel.name}」，地图与每日往返通勤已更新 🏨`
    );
  };

  const handleClearHotel = () => {
    updateActiveTrip((prev) => ({ ...prev, hotel: null }));
    showToast(
      lang === "en" ? "Hotel anchor cleared" : lang === "de" ? "Hotel-Anker entfernt" : "已清除酒店位置"
    );
  };

  const handleSearchCustomPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !placeQuery.trim() || placeSearching) return;
    setPlaceSearching(true);
    try {
      const params = new URLSearchParams({
        q: placeQuery.trim(),
        city: activeTrip.destination,
        mode: "place",
        lang,
        lat: String(activeTrip.center.lat),
        lng: String(activeTrip.center.lng),
      });
      const res = await fetch(`/api/search-place?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { results?: PlaceSearchResult[] };
        setPlaceResults(data.results || []);
      }
    } catch {
      setPlaceResults([]);
    } finally {
      setPlaceSearching(false);
    }
  };

  const handleAddCustomStop = (hit: PlaceSearchResult) => {
    if (!activeTrip) return;
    const newStop: TripStop = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: "15:00",
      duration: formatDurationLabel(hit.durationMinutes, lang),
      title: hit.name,
      subtitle: hit.subtitle,
      category: hit.category,
      neighborhood: activeTrip.destination,
      description: hit.description,
      photoTip: hit.photoTip,
      tags:
        lang === "en"
          ? ["Custom Stop", "Real Location"]
          : lang === "de"
          ? ["Eigener Stopp", "Echter Ort"]
          : ["手动添加", "真实地点"],
      estimatedCost: hit.estimatedCost,
      lat: hit.lat,
      lng: hit.lng,
      address: hit.address,
      imageUrl: hit.imageUrl,
      landmarkQuery: hit.landmarkQuery,
    };

    updateActiveTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.day === activeDay ? { ...d, stops: retimeStopsForDay([...d.stops, newStop]) } : d
      ),
    }));
    setSelectedStopId(newStop.id);
    setAddStopOpen(false);
    setPlaceQuery("");
    setPlaceResults([]);
    showToast(
      lang === "en"
        ? `Added "${newStop.title}" to Day 0${activeDay} & recalculated schedule ✨`
        : lang === "de"
        ? `„${newStop.title}“ zu Tag 0${activeDay} hinzugefügt ✨`
        : `已将「${newStop.title}」加入第 ${activeDay} 天并自动重算时间线 ✨`
    );
  };

  // Meal Guard 1-Click Local Food Insertion
  const handleQuickInsertMeal = async () => {
    if (!activeTrip || !currentDayObj || insertingMeal) return;
    setInsertingMeal(true);
    try {
      const midStop = currentDayObj.stops[Math.floor(currentDayObj.stops.length / 2)] || currentDayObj.stops[0];
      const mealKeyword =
        lang === "en" ? "local food market restaurant" : lang === "de" ? "traditionelles Restaurant Markt" : "美食 老字号 市场";
      const params = new URLSearchParams({
        q: mealKeyword,
        city: activeTrip.destination,
        mode: "place",
        lang,
        lat: String(midStop?.lat ?? activeTrip.center.lat),
        lng: String(midStop?.lng ?? activeTrip.center.lng),
      });
      const res = await fetch(`/api/search-place?${params.toString()}`);
      const data = res.ok ? ((await res.json()) as { results?: PlaceSearchResult[] }) : { results: [] };
      const existingNorms = new Set(
        activeTrip.days.flatMap((d) => d.stops.map((s) => s.title.toLowerCase()))
      );
      const picked = (data.results || []).find(
        (r) => !existingNorms.has(r.name.toLowerCase())
      );

      const mealStop: TripStop = picked
        ? {
            id: `meal-${Date.now()}`,
            time: "12:30",
            duration: formatDurationLabel(75, lang),
            title: picked.name,
            subtitle: picked.subtitle,
            category: "food",
            neighborhood: activeTrip.destination,
            description: picked.description,
            photoTip: picked.photoTip,
            tags:
              lang === "en"
                ? ["Local Cuisine", "Meal Stop"]
                : lang === "de"
                ? ["Lokale Küche", "Essenspause"]
                : ["地道美食", "顺路餐段"],
            estimatedCost: picked.estimatedCost || 140,
            lat: picked.lat,
            lng: picked.lng,
            address: picked.address,
            imageUrl: picked.imageUrl,
            landmarkQuery: picked.landmarkQuery,
          }
        : {
            id: `meal-${Date.now()}`,
            time: "12:30",
            duration: formatDurationLabel(75, lang),
            title:
              lang === "en"
                ? `${activeTrip.destination} Local Signature Dining`
                : lang === "de"
                ? `${activeTrip.destination} Lokale Spezialitäten`
                : `${activeTrip.destination}当地招牌老字号餐厅`,
            subtitle:
              lang === "en" ? "Convenient Midday Meal" : lang === "de" ? "Kulinarische Pause" : "顺路地道正餐补给",
            category: "food",
            neighborhood: activeTrip.destination,
            description:
              lang === "en"
                ? `Recharge near ${midStop?.title || activeTrip.destination} with authentic regional specialties.`
                : lang === "de"
                ? `Genieße regionale Spezialitäten direkt in der Nähe von ${midStop?.title || activeTrip.destination}.`
                : `在「${midStop?.title || activeTrip.destination}」周边品尝当地招牌菜，顺路补充能量再出发。`,
            photoTip:
              lang === "en"
                ? "Photograph the signature local dishes in natural window light."
                : lang === "de"
                ? "Regionale Spezialitäten wirken im Tageslicht am appetitlichsten."
                : "记录色香味俱全的当地招牌料理，充满旅行烟火气。",
            tags:
              lang === "en"
                ? ["Local Cuisine", "Meal Stop"]
                : lang === "de"
                ? ["Lokale Küche", "Essenspause"]
                : ["地道美食", "顺路餐段"],
            estimatedCost: 140,
            lat: Number(((midStop?.lat ?? activeTrip.center.lat) + 0.002).toFixed(5)),
            lng: Number(((midStop?.lng ?? activeTrip.center.lng) + 0.002).toFixed(5)),
            address: `${activeTrip.destination}`,
            imageUrl: "",
            landmarkQuery: activeTrip.destination,
          };

      const insertIdx = Math.max(1, Math.floor(currentDayObj.stops.length / 2));
      updateActiveTrip((prev) => ({
        ...prev,
        days: prev.days.map((d) => {
          if (d.day !== activeDay) return d;
          const next = [...d.stops];
          next.splice(insertIdx, 0, mealStop);
          return { ...d, stops: retimeStopsForDay(next) };
        }),
      }));
      setSelectedStopId(mealStop.id);
      showToast(
        lang === "en"
          ? `Inserted "${mealStop.title}" into Day 0${activeDay} 🍽️`
          : lang === "de"
          ? `„${mealStop.title}“ zu Tag 0${activeDay} hinzugefügt 🍽️`
          : `已在第 ${activeDay} 天顺路插入美食站「${mealStop.title}」🍽️`
      );
    } finally {
      setInsertingMeal(false);
    }
  };

  // On-Trip Check-in Toggle
  const handleToggleCheckInStop = (stopId: string) => {
    updateActiveTrip((prev) => {
      const current = new Set(prev.checkedStopIds || []);
      if (current.has(stopId)) current.delete(stopId);
      else current.add(stopId);
      return { ...prev, checkedStopIds: Array.from(current) };
    });
  };

  // Import shared `.roamance.json` file
  const handleImportTrip = (imported: TripPlan) => {
    const normalized: TripPlan = {
      ...imported,
      id: imported.id || `imported-${Date.now()}`,
      startDate: imported.startDate || startDate,
    };
    openTripWorkspace(normalized);
    if (!savedTrips.some((s) => s.id === normalized.id)) {
      persistSavedTrips([normalized, ...savedTrips]);
    }
    showToast(
      lang === "en"
        ? `Imported "${normalized.title}" ✨`
        : lang === "de"
        ? `„${normalized.title}“ importiert ✨`
        : `已导入行程「${normalized.title}」✨`
    );
  };

  // Swap a stop with a real nearby unvisited classic landmark via `/api/swap-landmark`
  const handleSwapNearbyLandmark = async (dayNum: number, stop: TripStop) => {
    if (!activeTrip || swappingStopId) return;
    setSwappingStopId(stop.id);
    try {
      const excludeTitles = activeTrip.days.flatMap((d) => d.stops.map((s) => s.title));
      const res = await fetch("/api/swap-landmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: activeTrip.destination,
          lang,
          currentStop: stop,
          excludeTitles,
          preferIndoor: Boolean(sunnyBackups[dayNum]),
        }),
      });
      if (!res.ok) {
        showToast(t.toasts.swapEmpty);
        return;
      }
      const data = (await res.json()) as { stop: TripStop };
      updateActiveTrip((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.day === dayNum
            ? {
                ...d,
                stops: d.stops.map((s) => (s.id === stop.id ? data.stop : s)),
              }
            : d
        ),
      }));
      setSelectedStopId(data.stop.id);
      showToast(t.toasts.swappedLandmark(data.stop.title));
    } catch {
      showToast(t.toasts.swapEmpty);
    } finally {
      setSwappingStopId(null);
    }
  };

  // Rainy-Day Indoor Mode Toggle (swaps outdoor stops to real nearby indoor classics & supports 1-click restore)
  const handleToggleRainyMode = async (dayNum: number) => {
    if (!activeTrip || rainyLoading) return;

    // Restore sunny plan if already in rainy mode for this day
    if (sunnyBackups[dayNum]) {
      const restored = sunnyBackups[dayNum];
      updateActiveTrip((prev) => ({
        ...prev,
        days: prev.days.map((d) => (d.day === dayNum ? { ...d, stops: restored } : d)),
      }));
      setSunnyBackups((prev) => {
        const next = { ...prev };
        delete next[dayNum];
        return next;
      });
      setSelectedStopId(null);
      showToast(t.toasts.rainyRestored);
      return;
    }

    const dayObj = activeTrip.days.find((d) => d.day === dayNum);
    if (!dayObj) return;

    setRainyLoading(true);
    try {
      const res = await fetch("/api/rainy-mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip: activeTrip,
          dayNumber: dayNum,
          lang,
        }),
      });
      if (!res.ok) throw new Error("Rainy mode failed");
      const data = (await res.json()) as {
        updatedStops: TripStop[];
        replacedCount: number;
      };

      if (data.replacedCount === 0) {
        showToast(t.toasts.rainyNoChange);
        return;
      }

      setSunnyBackups((prev) => ({ ...prev, [dayNum]: dayObj.stops }));
      updateActiveTrip((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.day === dayNum ? { ...d, stops: retimeStopsForDay(data.updatedStops) } : d
        ),
      }));
      setSelectedStopId(null);
      showToast(t.toasts.rainyEnabled(data.replacedCount));
    } catch {
      showToast(t.toasts.rainyNoChange);
    } finally {
      setRainyLoading(false);
    }
  };

  const handleSendChat = async (text: string) => {
    if (!activeTrip || !text.trim() || chatLoading) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: nowTimeString(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip: activeTrip,
          message: text,
          activeDay,
          lang,
          history: chatMessages
            .filter((m) => m.id !== "welcome")
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content })),
          customApi: apiConfig.apiKey ? apiConfig : undefined,
        }),
      });
      if (!res.ok) throw new Error("Chat refine failed");
      const data = (await res.json()) as {
        reply: string;
        changesSummary: string[];
        updatedTrip: TripPlan;
      };

      updateActiveTrip(() => ({
        ...data.updatedTrip,
        startDate: activeTrip.startDate || startDate,
      }));
      if (data.updatedTrip.days.length < activeDay) {
        setActiveDay(data.updatedTrip.days.length);
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        changesSummary: data.changesSummary,
        timestamp: nowTimeString(),
      };
      setChatMessages((prev) => [...prev, aiMsg]);
      showToast(t.toasts.chatUpdated);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: t.chatError,
          timestamp: nowTimeString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSaveApiConfig = (cfg: CustomApiConfig) => {
    setApiConfig(cfg);
    try {
      localStorage.setItem(STORAGE_API_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
    showToast(cfg.apiKey ? t.toasts.apiConnected : t.toasts.apiReset);
  };

  const currentDayObj = useMemo(() => {
    if (!activeTrip) return null;
    return activeTrip.days.find((d) => d.day === activeDay) || activeTrip.days[0] || null;
  }, [activeTrip, activeDay]);

  const activeStartDate = activeTrip?.startDate || startDate;

  const activeWeatherCenter = currentDayObj?.cityCenter || activeTrip?.center;

  // Fetch real weather forecast (tracks active day's city center for multi-city trips!)
  useEffect(() => {
    if (!activeTrip || !activeWeatherCenter) {
      setWeatherByDay({});
      return;
    }
    const controller = new AbortController();
    const fetchWeather = async () => {
      setWeatherLoading(true);
      try {
        const params = new URLSearchParams({
          lat: String(activeWeatherCenter.lat),
          lng: String(activeWeatherCenter.lng),
          startDate: activeStartDate,
          days: String(activeTrip.days.length),
        });
        const res = await fetch(`/api/weather?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { days?: DayWeatherIntel[] };
        if (Array.isArray(data.days)) {
          const map: Record<number, DayWeatherIntel> = {};
          for (const item of data.days) {
            map[item.day] = item;
          }
          setWeatherByDay(map);
        }
      } catch {
        // ignore abort or transient network error
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    };
    fetchWeather();
    return () => controller.abort();
  }, [
    activeTrip?.id,
    activeWeatherCenter?.lat,
    activeWeatherCenter?.lng,
    activeTrip?.days.length,
    activeStartDate,
  ]);

  const currentDayWeather = weatherByDay[activeDay] || null;

  const currentDayOutdoorCount = useMemo(() => {
    if (!currentDayObj) return 0;
    return currentDayObj.stops.filter((s) => isStopOutdoorExposed(s)).length;
  }, [currentDayObj]);

  const currentDayPacing = useMemo(() => {
    if (!currentDayObj) return null;
    return computeDayPacing(currentDayObj.stops, activeTrip?.hotel);
  }, [currentDayObj, activeTrip?.hotel]);

  const checkedStopIdSet = useMemo(
    () => new Set(activeTrip?.checkedStopIds || []),
    [activeTrip?.checkedStopIds]
  );

  const onTripNextStop = useMemo(() => {
    if (!currentDayObj) return null;
    return currentDayObj.stops.find((s) => !checkedStopIdSet.has(s.id)) || null;
  }, [currentDayObj, checkedStopIdSet]);

  const onTripCompletedCount = useMemo(() => {
    if (!currentDayObj) return 0;
    return currentDayObj.stops.filter((s) => checkedStopIdSet.has(s.id)).length;
  }, [currentDayObj, checkedStopIdSet]);

  const hotelToFirstTransit = useMemo(() => {
    if (!activeTrip?.hotel || !currentDayObj || currentDayObj.stops.length === 0) return null;
    return computeTransitSegment(activeTrip.hotel, currentDayObj.stops[0], lang);
  }, [activeTrip?.hotel, currentDayObj, lang]);

  const lastToHotelTransit = useMemo(() => {
    if (!activeTrip?.hotel || !currentDayObj || currentDayObj.stops.length === 0) return null;
    return computeTransitSegment(
      currentDayObj.stops[currentDayObj.stops.length - 1],
      activeTrip.hotel,
      lang
    );
  }, [activeTrip?.hotel, currentDayObj, lang]);

  const currentDayDateMeta = useMemo(
    () => getDayDateMeta(activeStartDate, activeDay, lang),
    [activeStartDate, activeDay, lang]
  );

  // Departure Countdown Pill text based on activeStartDate
  const departureCountdownLabel = useMemo(() => {
    if (!activeStartDate || !activeTrip) return null;
    const todayStr = new Date().toISOString().slice(0, 10);
    const t0 = new Date(`${todayStr}T00:00:00Z`).getTime();
    const t1 = new Date(`${activeStartDate}T00:00:00Z`).getTime();
    if (Number.isNaN(t1)) return null;
    const diffDays = Math.round((t1 - t0) / 86400000);
    if (diffDays > 0) {
      return lang === "zh"
        ? `距出发还有 ${diffDays} 天`
        : lang === "de"
        ? `Noch ${diffDays} Tage bis Start`
        : `${diffDays}d until departure`;
    }
    if (diffDays === 0) {
      return lang === "zh" ? "今天出发 ✨" : lang === "de" ? "Heute geht's los ✨" : "Departing Today ✨";
    }
    const dayIntoTrip = Math.abs(diffDays) + 1;
    if (dayIntoTrip <= activeTrip.days.length) {
      return lang === "zh"
        ? `旅途进行中 · 第 ${dayIntoTrip} 天`
        : lang === "de"
        ? `Unterwegs · Tag ${dayIntoTrip}`
        : `On Trip · Day ${dayIntoTrip}`;
    }
    return null;
  }, [activeStartDate, activeTrip, lang]);

  const checklistProgress = useMemo(() => {
    if (!activeTrip || activeTrip.checklist.length === 0) return "0/0";
    const done = activeTrip.checklist.filter((c) => c.checked).length;
    return `${done}/${activeTrip.checklist.length}`;
  }, [activeTrip]);

  const isRainyActive = Boolean(sunnyBackups[activeDay]);
  const itineraryTopRef = useRef<HTMLDivElement | null>(null);

  const handleSelectDay = (dayNum: number, scrollToTop = false) => {
    setActiveDay(dayNum);
    setSelectedStopId(null);
    if (scrollToTop) {
      requestAnimationFrame(() => {
        itineraryTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const currentDayIndex = useMemo(() => {
    if (!activeTrip) return -1;
    return activeTrip.days.findIndex((d) => d.day === activeDay);
  }, [activeTrip, activeDay]);

  const prevDayObj =
    activeTrip && currentDayIndex > 0 ? activeTrip.days[currentDayIndex - 1] : null;
  const nextDayObj =
    activeTrip && currentDayIndex >= 0 && currentDayIndex < activeTrip.days.length - 1
      ? activeTrip.days[currentDayIndex + 1]
      : null;

  const destSuggestions = useMemo(
    () => searchCityCatalog(destination, lang),
    [destination, lang]
  );

  const filteredCatalogCities = useMemo(() => {
    if (catalogRegion === "all") return CITY_CATALOG;
    return CITY_CATALOG.filter((c) => c.region === catalogRegion);
  }, [catalogRegion]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] bg-paper-grain text-[#1C1917]">
      {/* Sticky Editorial Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#EAE3D8]/80 bg-[#FAF7F2]/88 backdrop-blur-xl no-print">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-8 h-16 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTrip(null)}
            className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
          >
            <span className="font-editorial text-xl sm:text-[28px] font-semibold tracking-[0.04em] text-[#1C1917] group-hover:text-[#C86D51] transition-colors whitespace-nowrap">
              Roamance
            </span>
            <span className="hidden lg:inline-flex items-center rounded-full border border-[#E5DDD2] bg-white/85 px-3 py-0.5 font-editorial italic text-xs text-[#6B645C] whitespace-nowrap">
              Find your way, make it yours.
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Mobile Currency Select (< sm) */}
            <select
              value={currency}
              onChange={(e) => handleSwitchCurrency(e.target.value as CurrencyCode)}
              aria-label="Currency"
              className="sm:hidden rounded-full border border-[#E5DDD2] bg-white px-2 py-1 font-mono-num text-[11px] font-semibold text-[#C86D51] outline-none"
            >
              {CURRENCY_ORDER.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            {/* Multi-Currency Switcher (sm+: CNY / EUR / USD / JPY) */}
            <div
              className="hidden sm:inline-flex items-center rounded-full border border-[#E5DDD2] bg-white/95 p-0.5 shadow-2xs"
              role="group"
              aria-label="Currency switcher"
            >
              {CURRENCY_ORDER.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSwitchCurrency(code)}
                  className={`rounded-full px-2 py-1 font-mono-num text-[10px] sm:text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                    currency === code
                      ? "bg-[#C86D51] text-white"
                      : "text-[#6B645C] hover:text-[#1C1917]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Trilingual Language Switcher (ZH / EN / DE) */}
            <div
              className="inline-flex items-center rounded-full border border-[#E5DDD2] bg-white/95 p-0.5 shadow-2xs shrink-0"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="h-3.5 w-3.5 text-[#9A9186] ml-2 mr-1 hidden xl:block" />
              {(
                [
                  { code: "zh" as const, label: "中文" },
                  { code: "en" as const, label: "EN" },
                  { code: "de" as const, label: "DE" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSwitchLang(item.code)}
                  className={`rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                    lang === item.code
                      ? "bg-[#1C1917] text-[#FAF7F2]"
                      : "text-[#6B645C] hover:text-[#1C1917]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setApiModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD2] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#57514A] hover:border-[#C86D51] hover:text-[#1C1917] transition cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#C86D51]" />
              <span className="hidden md:inline">
                {apiConfig.apiKey ? t.navApiConnected : t.navAiEngine}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiConfig.apiKey ? "bg-[#586F5B]" : "bg-[#C86D51]"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD2] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition cursor-pointer"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#C86D51]" />
              <span className="hidden sm:inline">{t.navSavedTrips}</span>
              {savedTrips.length > 0 && (
                <span className="rounded-full bg-[#C86D51] px-1.5 py-0.2 font-mono-num text-[10px] font-semibold text-white">
                  {savedTrips.length}
                </span>
              )}
            </button>

            {activeTrip && (
              <button
                type="button"
                onClick={() => setActiveTrip(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.navNewTrip}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {!activeTrip ? (
        /* ==================== HOME / DISCOVERY STUDIO ==================== */
        <main className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 pt-10 pb-24">
          {/* Editorial Hero Section */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD2] bg-white/90 px-3.5 py-1.5 text-xs text-[#6B645C] shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#C86D51]" />
                <span className="font-editorial tracking-[0.16em] uppercase text-[11px] font-semibold text-[#1C1917]">
                  {t.heroEyebrow}
                </span>
                <span className="text-[#D4C8B8]">|</span>
                <span className="font-editorial italic text-[#C86D51] font-medium">
                  Find your way, make it yours.
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.14] text-[#1C1917]">
                {t.heroTitleLine1}
                <br />
                <span className="relative inline-block font-editorial italic font-semibold text-[#C86D51]">
                  {t.heroTitleHighlight}
                  <span className="absolute -bottom-1 left-0 right-0 h-2.5 bg-[#C86D51]/15 -rotate-1 rounded-full" />
                </span>
              </h1>

              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#6B645C]">
                {t.heroDesc}
              </p>

              <div className="flex flex-wrap gap-2 pt-1 text-xs text-[#6B645C]">
                {t.heroFeaturePills.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F2ECE3]/90 px-3 py-1"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#586F5B]" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Realistic Iconic Landmarks Polaroid Collage */}
            <div className="lg:col-span-5 relative hidden sm:block">
              <div className="relative mx-auto h-[340px] max-w-[445px]">
                <div
                  onClick={() => openTripWorkspace(curatedTrips[lang === "de" ? 2 : 1])}
                  className="absolute right-0 top-2 w-[240px] rotate-6 rounded-2xl border border-[#EAE3D8] bg-white p-2.5 shadow-[0_18px_40px_rgba(28,25,23,0.09)] transition hover:rotate-3 hover:scale-[1.02] cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-xl">
                    <img
                      src={
                        lang === "de"
                          ? "/images/landmarks/berlin_brandenburg.jpg"
                          : "/images/landmarks/eiffel.jpg"
                      }
                      alt={lang === "de" ? "Brandenburg Gate Berlin" : "Eiffel Tower Paris"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="font-editorial text-xs tracking-wider text-[#1C1917]">
                      {lang === "de"
                        ? "Berlin · Brandenburger Tor"
                        : lang === "zh"
                        ? "巴黎 · 埃菲尔铁塔"
                        : "PARIS · EIFFEL TOWER"}
                    </span>
                    <span className="font-mono-num text-[10px] text-[#8C8378]">
                      {lang === "de" ? "52.51° N" : "48.85° N"}
                    </span>
                  </div>
                </div>

                <div
                  onClick={() => openTripWorkspace(curatedTrips[0])}
                  className="absolute left-0 top-12 w-[272px] -rotate-3 rounded-2xl border border-[#EAE3D8] bg-white p-3 shadow-[0_22px_50px_rgba(28,25,23,0.13)] transition hover:rotate-0 hover:scale-[1.02] cursor-pointer animate-float-slow"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                    <img
                      src="/images/landmarks/kiyomizu.jpg"
                      alt="Kiyomizu-dera Temple Kyoto"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#FAF7F2]/92 px-2 py-0.5 text-[10px] font-medium text-[#1C1917] backdrop-blur-xs">
                      {lang === "zh" ? "世界遗产 · 京都" : lang === "de" ? "UNESCO · Kyoto" : "UNESCO · KYOTO"}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <div>
                      <p className="text-xs font-semibold text-[#1C1917]">
                        {curatedTrips[0].destination} ·{" "}
                        {lang === "zh" ? "清水寺 & 金阁寺" : "Kiyomizu & Kinkaku-ji"}
                      </p>
                      <p className="font-editorial italic text-[11px] text-[#8C8378]">
                        Find your way, make it yours.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F8ECE8] px-2 py-0.5 font-mono-num text-[11px] font-medium text-[#C86D51]">
                      {formatMoney(7500, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================== AI PLANNER COMPOSER CARD ==================== */}
          <section id="roamance-composer" className="mt-10 sm:mt-12">
            <form
              onSubmit={handleGenerate}
              className="relative rounded-[32px] border border-[#E6DED2] bg-white/95 p-5 sm:p-7 shadow-[0_20px_60px_rgba(38,30,22,0.06)] backdrop-blur-xl"
            >
              {isGenerating && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-[32px] bg-[#FAF7F2]/94 backdrop-blur-md px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF7F2] shadow-lg mb-4">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                  <p className="font-editorial text-xs uppercase tracking-[0.24em] text-[#C86D51]">
                    {t.loadingEyebrow}
                  </p>
                  <p className="mt-2 text-base font-medium text-[#1C1917]">
                    {t.loadingPhases[loadingPhase]}
                  </p>
                  <p className="mt-1.5 text-xs text-[#8C8378]">{t.loadingSub}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <label
                  htmlFor="roamance-prompt"
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C8378] flex items-center gap-1.5"
                >
                  <Wand2 className="h-3.5 w-3.5 text-[#C86D51]" />
                  {t.composerTitle}
                </label>

                {/* Single-City vs Multi-City Mode Switch */}
                <div className="inline-flex items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPlannerMode("single")}
                    className={`rounded-full px-3 py-1 font-medium transition cursor-pointer ${
                      plannerMode === "single"
                        ? "bg-[#1C1917] text-white"
                        : "text-[#6B645C] hover:text-[#1C1917]"
                    }`}
                  >
                    {lang === "zh" ? "单城深度游" : lang === "de" ? "Eine Stadt" : "Single City"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlannerMode("multi")}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium transition cursor-pointer ${
                      plannerMode === "multi"
                        ? "bg-[#C86D51] text-white"
                        : "text-[#6B645C] hover:text-[#1C1917]"
                    }`}
                  >
                    <TrainFront className="h-3 w-3" />
                    {lang === "zh" ? "多城联游" : lang === "de" ? "Multi-Stadt" : "Multi-City"}
                  </button>
                </div>
              </div>

              {plannerMode === "single" ? (
                <>
                  <textarea
                    id="roamance-prompt"
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t.composerPlaceholder}
                    className="w-full resize-none rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/75 px-4 py-3.5 text-sm sm:text-base text-[#1C1917] placeholder:text-[#A39A8E] outline-none focus:border-[#C86D51] focus:bg-white transition"
                  />

                  {/* Quick Classic Idea Chips */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-[#9A9186]">{t.tryIdeasLabel}</span>
                    {t.quickIdeas.map((idea) => (
                      <button
                        key={idea.label}
                        type="button"
                        onClick={() => {
                          setPrompt(idea.prompt);
                          setDestination(idea.dest);
                          setDays(idea.days);
                          setCustomBudgetInput(String(convertFromCny(idea.budget, currency)));
                        }}
                        className="rounded-full border border-[#EAE3D8] bg-[#FAF7F2] px-3 py-1 text-xs text-[#57514A] hover:border-[#C86D51] hover:bg-[#F8ECE8] hover:text-[#C86D51] transition cursor-pointer"
                      >
                        {idea.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                /* Multi-City Route Builder */
                <div className="space-y-3 rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/75 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                      <Route className="h-3.5 w-3.5 text-[#C86D51]" />
                      {lang === "zh"
                        ? "串联 2–3 座城市，自动衔接城际高铁 / 航班与每日地图"
                        : lang === "de"
                        ? "Verbinde 2–3 Städte inkl. automatischer Intercity-Verbindungen"
                        : "Chain 2–3 cities with automatic intercity rail/flight transfers & live maps"}
                    </span>
                    {multiLegs.length < 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMultiLegs((prev) => [
                            ...prev,
                            { destination: lang === "zh" ? "布拉格" : "Prague", days: 2 },
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#C86D51]/40 bg-white px-2.5 py-1 text-[11px] font-medium text-[#C86D51] hover:bg-[#C86D51] hover:text-white transition cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        {lang === "zh" ? "添加下一城" : lang === "de" ? "+ Stadt" : "Add City"}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {multiLegs.map((leg, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-2xl border border-[#E5DDD2] bg-white px-3 py-2.5"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C86D51] font-mono-num text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={leg.destination}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMultiLegs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, destination: val } : item))
                            );
                          }}
                          placeholder={lang === "zh" ? "城市名…" : "City…"}
                          className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#1C1917] outline-none"
                        />
                        <select
                          value={leg.days}
                          onChange={(e) => {
                            const d = Number(e.target.value);
                            setMultiLegs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, days: d } : item))
                            );
                          }}
                          className="rounded-lg border border-[#EAE3D8] bg-[#FAF7F2] px-2 py-1 font-mono-num text-xs font-medium text-[#1C1917] outline-none cursor-pointer"
                        >
                          {[1, 2, 3, 4].map((d) => (
                            <option key={d} value={d}>
                              {d}{t.dayUnit}
                            </option>
                          ))}
                        </select>
                        {multiLegs.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setMultiLegs((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-[#9A9186] hover:text-red-500 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Multi-City Presets */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-[#9A9186]">
                      {lang === "zh" ? "热门联游推荐：" : lang === "de" ? "Beliebte Kombis:" : "Popular combos:"}
                    </span>
                    {MULTI_CITY_PRESETS.map((preset) => (
                      <button
                        key={preset.label.en}
                        type="button"
                        onClick={() => {
                          setMultiLegs(
                            preset.legs.map((l) => ({ destination: l.dest[lang], days: l.days }))
                          );
                          setCustomBudgetInput(String(convertFromCny(preset.budget, currency)));
                        }}
                        className="rounded-full border border-[#EAE3D8] bg-white px-3 py-1 text-[11px] text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                      >
                        {preset.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Structured Controls Grid: Destination (with 41-City Autocomplete), Start Date, Days, Custom Budget, Travelers */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-5 border-t border-[#F0EAE0]">
                {/* Destination with Smart Autocomplete */}
                <div className="relative rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/60 px-3.5 py-2.5 focus-within:border-[#C86D51] focus-within:bg-white transition">
                  <label className="flex items-center gap-1 text-[11px] text-[#8C8378]">
                    <MapPin className="h-3 w-3 text-[#C86D51]" />
                    {plannerMode === "multi"
                      ? lang === "zh"
                        ? "已选联游路线"
                        : lang === "de"
                        ? "Gewählte Route"
                        : "Selected Route"
                      : t.destLabel}
                  </label>
                  {plannerMode === "multi" ? (
                    <p className="mt-1 truncate text-sm font-medium text-[#1C1917]">
                      {multiLegs.map((l) => l.destination).filter(Boolean).join(" → ")}
                    </p>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={destination}
                        onFocus={() => setDestDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setDestDropdownOpen(false), 180)}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          setDestDropdownOpen(true);
                        }}
                        placeholder={t.destPlaceholder}
                        autoComplete="off"
                        className="mt-1 w-full bg-transparent text-sm font-medium text-[#1C1917] placeholder:text-[#B1A89D] outline-none"
                      />
                      {destDropdownOpen && destSuggestions.length > 0 && (
                        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-64 overflow-y-auto rounded-2xl border border-[#E5DDD2] bg-white p-1.5 shadow-[0_18px_40px_rgba(28,25,23,0.14)]">
                          <p className="px-2.5 py-1 text-[10px] font-medium text-[#9A9186]">
                            {lang === "zh"
                              ? "✦ 41 座小红书精选热门城（亦支持输入全球任意城市）"
                              : lang === "de"
                              ? "✦ 41 kuratierte Top-Städte (oder jede Stadt weltweit)"
                              : "✦ 41 Curated Hot Cities (or type any city worldwide)"}
                          </p>
                          {destSuggestions.map((city) => (
                            <button
                              key={city.id}
                              type="button"
                              onMouseDown={(ev) => {
                                ev.preventDefault();
                                setDestination(city.name[lang]);
                                setCustomBudgetInput(
                                  String(convertFromCny(city.defaultBudget, currency))
                                );
                                setDestDropdownOpen(false);
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left hover:bg-[#FAF7F2] transition cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#1C1917]">
                                  {city.name[lang]}{" "}
                                  <span className="font-normal text-[#8C8378]">
                                    · {city.country[lang]}
                                  </span>
                                </p>
                                <p className="truncate text-[10px] text-[#9A9186]">
                                  {city.tagline[lang]}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full bg-[#F8ECE8] px-2 py-0.5 text-[9px] font-semibold text-[#C86D51]">
                                ✦
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Start Date (Powers Real Weekday Closure Warnings!) */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/60 px-3.5 py-2.5 focus-within:border-[#C86D51] focus-within:bg-white transition">
                  <label className="flex items-center gap-1 text-[11px] text-[#8C8378]">
                    <Calendar className="h-3 w-3 text-[#C86D51]" />
                    {t.startDateLabel}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full bg-transparent font-mono-num text-xs sm:text-sm font-medium text-[#1C1917] outline-none cursor-pointer"
                  />
                </div>

                {/* Days */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/60 px-3.5 py-2.5">
                  <label className="flex items-center gap-1 text-[11px] text-[#8C8378]">
                    <Clock className="h-3 w-3 text-[#C86D51]" />
                    {t.daysLabel}
                  </label>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[2, 3, 4, 5, 6].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDays(d)}
                        className={`flex-1 rounded-lg py-1 font-mono-num text-xs font-medium transition cursor-pointer ${
                          days === d
                            ? "bg-[#1C1917] text-[#FAF7F2]"
                            : "bg-white text-[#6B645C] hover:bg-[#EFE9DF]"
                        }`}
                      >
                        {d}{t.dayUnit}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Multi-Currency Budget */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/60 px-3.5 py-2.5 focus-within:border-[#C86D51] focus-within:bg-white transition">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-1 text-[11px] text-[#8C8378]">
                      <Wallet className="h-3 w-3 text-[#C86D51]" />
                      {t.budgetLabel.replace(/（¥）|\(¥\)/, `(${currency})`)}
                    </label>
                  </div>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="font-mono-num text-xs font-semibold text-[#C86D51]">
                      {curMeta.symbol}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customBudgetInput}
                      onChange={(e) => setCustomBudgetInput(e.target.value.replace(/[^\d]/g, ""))}
                      className="w-full bg-transparent font-mono-num text-sm font-semibold text-[#1C1917] outline-none"
                    />
                  </div>
                </div>

                {/* Travelers */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/60 px-3.5 py-2.5">
                  <label className="flex items-center gap-1 text-[11px] text-[#8C8378]">
                    <Users className="h-3 w-3 text-[#C86D51]" />
                    {t.travelersLabel}
                  </label>
                  <select
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                    className="mt-1.5 w-full bg-transparent text-sm font-medium text-[#1C1917] outline-none cursor-pointer"
                  >
                    {t.travelerOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Vibe Selector & Generate Button */}
              <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-[#8C8378] mr-1">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {t.vibesLabel}
                  </span>
                  {t.vibeOptions.map((vibe) => {
                    const active = selectedVibeIds.includes(vibe.id);
                    return (
                      <button
                        key={vibe.id}
                        type="button"
                        onClick={() => toggleVibe(vibe.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          active
                            ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                            : "border-[#E5DDD2] bg-white text-[#57514A] hover:border-[#C86D51]"
                        }`}
                      >
                        <span>{vibe.emoji}</span>
                        <span>{vibe.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C86D51] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(200,109,81,0.32)] hover:bg-[#B25A3F] active:scale-[0.99] transition cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  {t.generateBtn}
                </button>
              </div>
            </form>
          </section>

          {/* ==================== 41-CITY CATEGORIZED INSPIRATION WALL ==================== */}
          <section className="mt-10">
            <div className="rounded-[28px] border border-[#EAE3D8] bg-white/90 p-5 sm:p-6 shadow-[0_8px_28px_rgba(38,30,22,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-editorial text-[11px] uppercase tracking-[0.22em] text-[#C86D51]">
                    {lang === "zh"
                      ? `ROAMANCE 精选目的地库 · 共 ${CITY_CATALOG.length} 座热门城`
                      : lang === "de"
                      ? `KURATIERTE TOP-STÄDTE · ${CITY_CATALOG.length} ZIELE`
                      : `CURATED HOT DESTINATIONS · ${CITY_CATALOG.length} CITIES`}
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold text-[#1C1917]">
                    {lang === "zh"
                      ? "小红书高人气目的地直达 · 点选即填，也支持全球任意小众城"
                      : lang === "de"
                      ? "Beliebte Reiseziele direkt wählen – oder weltweit jede Stadt eingeben"
                      : "Pick a curated hot city below — or type any city on Earth"}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all" as const, zh: "全部精选", en: "All", de: "Alle" },
                      { id: "china" as const, zh: "国内热门", en: "China", de: "China" },
                      { id: "asia" as const, zh: "亚洲必去", en: "Asia", de: "Asien" },
                      { id: "europe" as const, zh: "欧洲经典", en: "Europe", de: "Europa" },
                      { id: "americas_oceania" as const, zh: "美澳风情", en: "Americas & AU", de: "Amerika & AU" },
                    ] as const
                  ).map((reg) => (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => setCatalogRegion(reg.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        catalogRegion === reg.id
                          ? "bg-[#1C1917] text-[#FAF7F2]"
                          : "bg-[#FAF7F2] text-[#6B645C] hover:bg-[#EFE9DF] hover:text-[#1C1917]"
                      }`}
                    >
                      {reg[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {filteredCatalogCities.map((city) => {
                  const isPicked = destination.trim().toLowerCase() === city.name[lang].toLowerCase();
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        setPlannerMode("single");
                        setDestination(city.name[lang]);
                        setCustomBudgetInput(String(convertFromCny(city.defaultBudget, currency)));
                        setPrompt("");
                        showToast(
                          lang === "zh"
                            ? `已选定「${city.name.zh}」，点击上方生成按钮即可出发 ✨`
                            : lang === "de"
                            ? `„${city.name.de}“ ausgewählt – jetzt Plan erstellen ✨`
                            : `Selected "${city.name.en}" — click Create Plan above ✨`
                        );
                        document
                          .getElementById("roamance-composer")
                          ?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                      className={`group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        isPicked
                          ? "border-[#C86D51] bg-[#C86D51] text-white shadow-xs"
                          : "border-[#EAE3D8] bg-[#FAF7F2]/80 text-[#3F3A34] hover:border-[#C86D51] hover:bg-white hover:text-[#C86D51]"
                      }`}
                    >
                      <span>{city.name[lang]}</span>
                      <span
                        className={`text-[10px] ${
                          isPicked ? "text-white/80" : "text-[#9A9186]"
                        }`}
                      >
                        {city.country[lang]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ==================== CURATED CLASSIC EDITIONS ==================== */}
          <section className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="font-editorial text-xs uppercase tracking-[0.24em] text-[#9A9186]">
                  {t.curatedEyebrow}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917]">
                  {t.curatedTitle}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#78716C]">{t.curatedDesc}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {curatedTrips.map((trip) => (
                <article
                  key={trip.id}
                  onClick={() => openTripWorkspace(trip)}
                  className="group flex flex-col overflow-hidden rounded-[26px] border border-[#EAE3D8] bg-white p-3 shadow-[0_10px_30px_rgba(38,30,22,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(38,30,22,0.09)] cursor-pointer"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[#F2ECE3]">
                    <img
                      src={trip.coverImage}
                      alt={trip.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/55 via-transparent to-transparent opacity-75" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#FAF7F2]/92 px-2.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#1C1917] backdrop-blur-xs">
                      {trip.daysCount}{t.dayUnit} · {trip.country}
                    </span>
                    <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#1C1917] opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                    <p className="absolute bottom-2.5 left-3 right-3 font-editorial text-[11px] uppercase tracking-[0.2em] text-white/95">
                      {trip.englishTitle}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col justify-between px-1.5 pt-3.5 pb-1">
                    <div>
                      <h3 className="text-base font-semibold text-[#1C1917] group-hover:text-[#C86D51] transition-colors">
                        {trip.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#78716C]">
                        {trip.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F2ECE3] flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {trip.vibeTags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#FAF7F2] px-2 py-0.5 text-[10px] text-[#6B645C]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-[#1C1917]">
                        {formatMoney(trip.totalBudget, currency)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      ) : (
        /* ==================== INTERACTIVE TRIP WORKSPACE ==================== */
        <main className="relative mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pt-6 pb-20">
          {isGenerating && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF7F2]/88 backdrop-blur-md px-6 text-center no-print">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF7F2] shadow-lg mb-3">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
              <p className="text-sm font-medium text-[#1C1917]">{t.loadingPhases[loadingPhase]}</p>
            </div>
          )}

          {/* Editorial Cover Header */}
          <section className="relative overflow-hidden rounded-[32px] border border-[#EAE3D8] bg-[#1C1917] shadow-[0_18px_50px_rgba(28,25,23,0.12)]">
            {activeTrip.coverImage && (
              <img
                src={activeTrip.coverImage}
                alt={activeTrip.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/90 via-[#1C1917]/65 to-[#1C1917]/30" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 p-6 sm:p-8 lg:p-10 text-[#FAF7F2]">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => setActiveTrip(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs text-white/90 hover:bg-white/25 backdrop-blur-md transition cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {t.backToHome}
                  </button>
                  <span className="rounded-full bg-[#C86D51]/90 px-2.5 py-1 text-[11px] font-medium text-white">
                    {activeTrip.source === "ai" ? t.sourceAi : t.sourceCurated}
                  </span>
                  <span className="font-editorial text-xs uppercase tracking-[0.22em] text-white/75 ml-1">
                    {activeTrip.englishTitle}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                  {activeTrip.title}
                </h1>
                <p className="text-xs sm:text-sm leading-relaxed text-white/85 max-w-xl">
                  {activeTrip.summary}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {/* Live Start Date Editor right in Workspace Header (powers live closure alerts!) */}
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 text-xs backdrop-blur-md transition cursor-pointer no-print">
                    <Calendar className="h-3.5 w-3.5 text-[#F1B8A5]" />
                    <span className="opacity-80">{t.startDateLabel}:</span>
                    <input
                      type="date"
                      value={activeStartDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStartDate(val);
                        updateActiveTrip((prev) => ({ ...prev, startDate: val }));
                      }}
                      className="bg-transparent font-mono-num text-xs text-white outline-none cursor-pointer [color-scheme:dark]"
                    />
                  </label>

                  {departureCountdownLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C86D51]/90 px-3 py-1 font-mono-num text-[11px] font-semibold text-white backdrop-blur-md">
                      <Clock className="h-3 w-3" />
                      {departureCountdownLabel}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab("budget")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 font-mono-num text-xs backdrop-blur-md transition cursor-pointer"
                  >
                    <Wallet className="h-3.5 w-3.5 text-[#F1B8A5]" />
                    {t.estBudgetPrefix} {formatMoney(activeTrip.totalBudget, currency)}
                  </button>

                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur-md">
                    <Users className="h-3.5 w-3.5 text-[#F1B8A5]" />
                    {activeTrip.travelers}
                  </span>

                  {/* Hotel Anchor Trigger Pill */}
                  <div className="inline-flex items-center rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md transition no-print">
                    <button
                      type="button"
                      onClick={() => setHotelPanelOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs text-white cursor-pointer"
                    >
                      <BedDouble className="h-3.5 w-3.5 text-[#F1B8A5]" />
                      <span className="max-w-[160px] truncate">
                        {activeTrip.hotel
                          ? activeTrip.hotel.name
                          : lang === "zh"
                          ? "设置我的酒店"
                          : lang === "de"
                          ? "Hotel festlegen"
                          : "Set My Hotel"}
                      </span>
                    </button>
                    {activeTrip.hotel && (
                      <button
                        type="button"
                        onClick={handleClearHotel}
                        className="pr-2.5 pl-0.5 text-white/75 hover:text-white cursor-pointer"
                        title="Clear hotel"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expandable Hotel Anchor Search Popover inside Header */}
                {hotelPanelOpen && (
                  <div className="mt-3 rounded-2xl border border-white/20 bg-[#1C1917]/92 p-3.5 backdrop-blur-xl no-print max-w-lg">
                    <form onSubmit={handleSearchHotel} className="flex items-center gap-2">
                      <Search className="h-3.5 w-3.5 text-[#F1B8A5] shrink-0" />
                      <input
                        type="text"
                        value={hotelQuery}
                        onChange={(e) => setHotelQuery(e.target.value)}
                        placeholder={
                          lang === "zh"
                            ? `输入你在${activeTrip.destination}预订的酒店或商圈名，如「京都站」「希尔顿」…`
                            : lang === "de"
                            ? `Hotel oder Viertel in ${activeTrip.destination} suchen…`
                            : `Search your hotel or area in ${activeTrip.destination}…`
                        }
                        className="flex-1 bg-transparent text-xs text-white placeholder:text-white/50 outline-none"
                      />
                      <button
                        type="submit"
                        disabled={hotelSearching}
                        className="rounded-full bg-[#C86D51] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#B25A3F] transition cursor-pointer"
                      >
                        {hotelSearching ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : lang === "zh" ? (
                          "搜索"
                        ) : lang === "de" ? (
                          "Suchen"
                        ) : (
                          "Search"
                        )}
                      </button>
                    </form>
                    {hotelResults.length > 0 && (
                      <div className="mt-2.5 space-y-1 max-h-44 overflow-y-auto border-t border-white/15 pt-2">
                        {hotelResults.map((hit) => (
                          <button
                            key={hit.id}
                            type="button"
                            onClick={() => handleSelectHotel(hit)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-white/90 hover:bg-white/15 transition cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">{hit.name}</p>
                              <p className="truncate text-[10px] text-white/60">{hit.address}</p>
                            </div>
                            <span className="shrink-0 font-mono-num text-[10px] text-[#F1B8A5]">
                              {hit.distanceKm} km
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 no-print">
                <button
                  type="button"
                  onClick={handleToggleSaveTrip}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium backdrop-blur-md transition cursor-pointer ${
                    isCurrentTripSaved
                      ? "bg-[#586F5B] text-white"
                      : "bg-white/15 text-white border border-white/25 hover:bg-white/25"
                  }`}
                >
                  {isCurrentTripSaved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4" />
                      {t.savedTrip}
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      {t.saveTrip}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] px-5 py-2.5 text-xs font-semibold text-[#1C1917] hover:bg-[#C86D51] hover:text-white transition cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  {t.shareExport}
                </button>
              </div>
            </div>
          </section>

          {/* Split Workspace */}
          <section className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left 7 cols: Tabs & Content */}
            <div className="lg:col-span-7 space-y-5">
              {/* Navigation Pills (5 tabs including Multi-Day Overview Board) */}
              <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#EAE3D8] bg-white p-1.5 shadow-xs no-print">
                {[
                  { id: "itinerary" as const, label: t.tabItinerary, icon: <Compass className="h-4 w-4" /> },
                  { id: "overview" as const, label: t.tabOverview, icon: <LayoutGrid className="h-4 w-4" /> },
                  { id: "budget" as const, label: t.tabBudget, icon: <Wallet className="h-4 w-4" /> },
                  {
                    id: "checklist" as const,
                    label: `${t.tabChecklist} (${checklistProgress})`,
                    icon: <CheckSquare className="h-4 w-4" />,
                  },
                  {
                    id: "chat" as const,
                    label: t.tabChat,
                    icon: <MessageSquareHeart className="h-4 w-4" />,
                    highlight: true,
                  },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex flex-1 min-w-fit items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
                        isActive
                          ? "bg-[#1C1917] text-[#FAF7F2] shadow-xs"
                          : "text-[#6B645C] hover:bg-[#FAF7F2] hover:text-[#1C1917]"
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                      {tab.highlight && !isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C86D51]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: ITINERARY WITH TRANSIT CONNECTORS, CLOSURE ALERTS, DRAG & DROP, SWAP NEARBY, RAINY MODE */}
              {activeTab === "itinerary" && currentDayObj && (
                <div ref={itineraryTopRef} className="space-y-4 scroll-mt-20">
                  {/* Day Switcher + Rainy-Day Indoor Mode Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {activeTrip.days.map((d) => {
                        const active = d.day === activeDay;
                        const dMeta = getDayDateMeta(activeStartDate, d.day, lang);
                        const dWeather = weatherByDay[d.day];
                        const hasClosureAlert = d.stops.some(
                          (s) => getLandmarkAdvisory(s, dMeta.weekday, lang).isClosedOnDate
                        );
                        return (
                          <button
                            key={d.day}
                            type="button"
                            onClick={() => handleSelectDay(d.day, false)}
                            className={`relative shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                              active
                                ? "border-[#C86D51] bg-[#C86D51] text-white shadow-sm"
                                : "border-[#EAE3D8] bg-white text-[#57514A] hover:border-[#C86D51]"
                            }`}
                          >
                            <span className="font-mono-num mr-1">
                              {lang === "zh"
                                ? `第 ${d.day} 天`
                                : lang === "de"
                                ? `TAG 0${d.day}`
                                : `DAY 0${d.day}`}
                            </span>
                            <span className="opacity-85 text-[11px]">· {dMeta.weekdayLabel}</span>
                            {dWeather && (
                              <span
                                className={`ml-1.5 inline-flex items-center gap-0.5 font-mono-num text-[10px] ${
                                  active ? "text-white/95" : "text-[#6B645C]"
                                }`}
                              >
                                <span>{getWeatherEmoji(dWeather.condition)}</span>
                                {dWeather.tempMax !== null && <span>{dWeather.tempMax}°</span>}
                              </span>
                            )}
                            {hasClosureAlert && (
                              <span
                                className="ml-1.5 inline-block h-2 w-2 rounded-full bg-amber-300 ring-2 ring-red-500"
                                title="Closure alert on this day"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Compact Smart Tools Row: Pure Reader Mode, Undo/Redo, Route Optimizer, Manual Add Stop, On-Trip Mode, Rainy Mode */}
                    <div className="flex flex-wrap items-center gap-1.5 no-print">
                      {/* Pure Reader / Edit Mode Toggle */}
                      <button
                        type="button"
                        onClick={() => {
                          setReaderMode((v) => {
                            const next = !v;
                            if (next) {
                              setEditingStopId(null);
                              setAddStopOpen(false);
                            }
                            return next;
                          });
                        }}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          readerMode
                            ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] shadow-xs"
                            : "border-[#E5DDD2] bg-white text-[#57514A] hover:border-[#1C1917] hover:text-[#1C1917]"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>
                          {lang === "zh"
                            ? readerMode
                              ? "退出纯净模式"
                              : "纯净浏览"
                            : lang === "de"
                            ? readerMode
                              ? "Bearbeiten"
                              : "Lesemodus"
                            : readerMode
                            ? "Exit Reader"
                            : "Pure Reader"}
                        </span>
                      </button>

                      {!readerMode && (
                        <>
                          <div className="inline-flex items-center rounded-full border border-[#E5DDD2] bg-white p-0.5">
                            <button
                              type="button"
                              disabled={undoStack.length === 0}
                              onClick={handleUndo}
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#57514A] hover:bg-[#FAF7F2] hover:text-[#1C1917] disabled:opacity-35 transition cursor-pointer"
                              title={lang === "zh" ? "撤销上一步 (Ctrl/Cmd+Z)" : "Undo (Ctrl/Cmd+Z)"}
                            >
                              <Undo2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">
                                {lang === "zh" ? "撤销" : lang === "de" ? "Zurück" : "Undo"}
                              </span>
                            </button>
                            <button
                              type="button"
                              disabled={redoStack.length === 0}
                              onClick={handleRedo}
                              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-[#57514A] hover:bg-[#FAF7F2] hover:text-[#1C1917] disabled:opacity-35 transition cursor-pointer"
                              title={lang === "zh" ? "重做 (Ctrl/Cmd+Shift+Z)" : "Redo"}
                            >
                              <Redo2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOptimizeDayRoute(activeDay)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E5DDD2] bg-white px-3 py-1.5 text-xs font-medium text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51] transition cursor-pointer"
                          >
                            <Route className="h-3.5 w-3.5 text-[#C86D51]" />
                            <span>
                              {lang === "zh"
                                ? "一键顺路重排"
                                : lang === "de"
                                ? "Route optimieren"
                                : "Optimize Route"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setAddStopOpen((v) => !v)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                              addStopOpen
                                ? "border-[#1C1917] bg-[#1C1917] text-white"
                                : "border-[#E5DDD2] bg-white text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51]"
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>
                              {lang === "zh" ? "手动加一站" : lang === "de" ? "Ort ergänzen" : "Add Stop"}
                            </span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setOnTripMode((v) => !v)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          onTripMode
                            ? "border-[#586F5B] bg-[#586F5B] text-white shadow-xs"
                            : "border-[#DCE5DD] bg-[#F4F8F5] text-[#455B48] hover:border-[#586F5B]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {lang === "zh"
                            ? onTripMode
                              ? "打卡模式中"
                              : "旅途打卡模式"
                            : lang === "de"
                            ? onTripMode
                              ? "Check-in aktiv"
                              : "Check-in Modus"
                            : onTripMode
                            ? "On-Trip Active"
                            : "On-Trip Check-in"}
                        </span>
                      </button>

                      {/* Rainy-Day Indoor Mode Button */}
                      {!readerMode && (
                        <button
                          type="button"
                          disabled={rainyLoading}
                          onClick={() => handleToggleRainyMode(activeDay)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                            isRainyActive
                              ? "border-[#3B5E7A] bg-[#3B5E7A] text-white shadow-sm hover:bg-[#2F4C63]"
                              : "border-[#D8E2EA] bg-[#F2F6F9] text-[#3B5E7A] hover:border-[#3B5E7A] hover:bg-[#E7F0F6]"
                          }`}
                        >
                          {rainyLoading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>{t.rainyModeLoading}</span>
                            </>
                          ) : isRainyActive ? (
                            <>
                              <Sun className="h-3.5 w-3.5" />
                              <span>{t.rainyModeActiveBtn}</span>
                            </>
                          ) : (
                            <>
                              <CloudRain className="h-3.5 w-3.5" />
                              <span>{t.rainyModeBtn}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Manual "Add Any Real Stop" Search Drawer */}
                  {addStopOpen && (
                    <div className="rounded-3xl border border-[#DFD2C2] bg-white p-4 shadow-sm space-y-3 no-print">
                      <form onSubmit={handleSearchCustomPlace} className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8ECE8] text-[#C86D51]">
                          <Search className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          value={placeQuery}
                          onChange={(e) => setPlaceQuery(e.target.value)}
                          placeholder={
                            lang === "zh"
                              ? `搜任意${activeTrip.destination}景点、餐厅或机位插入第 ${activeDay} 天，如「拉面」「美术馆」…`
                              : lang === "de"
                              ? `Beliebigen Ort oder Restaurant in ${activeTrip.destination} suchen…`
                              : `Search any landmark, museum, or restaurant in ${activeTrip.destination} to add…`
                          }
                          className="flex-1 bg-transparent text-xs sm:text-sm text-[#1C1917] placeholder:text-[#9A9186] outline-none"
                        />
                        <button
                          type="submit"
                          disabled={placeSearching}
                          className="rounded-full bg-[#1C1917] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#C86D51] transition cursor-pointer"
                        >
                          {placeSearching ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : lang === "zh" ? (
                            "搜索地点"
                          ) : lang === "de" ? (
                            "Suchen"
                          ) : (
                            "Search"
                          )}
                        </button>
                      </form>

                      {placeResults.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#F2ECE3]">
                          {placeResults.map((hit) => (
                            <div
                              key={hit.id}
                              className="flex items-center justify-between gap-2 rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/75 px-3 py-2.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-[#1C1917]">
                                  {hit.name}
                                </p>
                                <p className="truncate text-[10px] text-[#78716C]">
                                  {hit.subtitle || hit.address} · {hit.distanceKm} km
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddCustomStop(hit)}
                                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C86D51] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#B25A3F] transition cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                                {lang === "zh" ? "加入" : lang === "de" ? "Plus" : "Add"}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* On-Trip Live Check-in Progress Companion Card */}
                  {onTripMode && (
                    <div className="rounded-3xl border border-[#C9DBC9] bg-[#F3F8F4] p-4 shadow-xs space-y-2.5 no-print">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#2E4D32]">
                          <CheckCircle2 className="h-4 w-4 text-[#586F5B]" />
                          <span>
                            {lang === "zh"
                              ? `旅途中打卡进度：已完成 ${onTripCompletedCount} / ${currentDayObj.stops.length} 站`
                              : lang === "de"
                              ? `Check-in Fortschritt: ${onTripCompletedCount} / ${currentDayObj.stops.length} erledigt`
                              : `On-Trip Progress: ${onTripCompletedCount} / ${currentDayObj.stops.length} checked in`}
                          </span>
                        </div>
                        {onTripNextStop ? (
                          <a
                            href={`https://maps.apple.com/?daddr=${onTripNextStop.lat},${onTripNextStop.lng}&q=${encodeURIComponent(onTripNextStop.title)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#586F5B] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#435946] transition"
                          >
                            <Navigation className="h-3 w-3" />
                            <span>
                              {lang === "zh"
                                ? `导航下一站：${onTripNextStop.title}`
                                : lang === "de"
                                ? `Nächster Stopp: ${onTripNextStop.title}`
                                : `Navigate Next: ${onTripNextStop.title}`}
                            </span>
                          </a>
                        ) : (
                          <span className="rounded-full bg-[#586F5B] px-3 py-1 text-[11px] font-semibold text-white">
                            {lang === "zh"
                              ? "今日全部打卡完成 🎉"
                              : lang === "de"
                              ? "Alle Stationen erledigt 🎉"
                              : "All stops completed today 🎉"}
                          </span>
                        )}
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCE8DE]">
                        <div
                          className="h-full rounded-full bg-[#586F5B] transition-all duration-500"
                          style={{
                            width: `${
                              currentDayObj.stops.length > 0
                                ? Math.round((onTripCompletedCount / currentDayObj.stops.length) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Day Editorial Header with Calendar Date */}
                  <div className="rounded-3xl border border-[#EAE3D8] bg-white p-5 sm:p-6 shadow-[0_8px_30px_rgba(38,30,22,0.03)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-editorial text-xs uppercase tracking-[0.2em] text-[#C86D51]">
                        {currentDayObj.dateLabel}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {currentDayPacing && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-num text-[11px] font-medium ${
                              currentDayPacing.level === "intense"
                                ? "border-[#F2C7BF] bg-[#FDF2F0] text-[#B63A24]"
                                : currentDayPacing.level === "relaxed"
                                ? "border-[#D4E2D6] bg-[#F4F9F5] text-[#45614A]"
                                : "border-[#EAE3D8] bg-[#FAF7F2] text-[#6B645C]"
                            }`}
                          >
                            <Footprints className="h-3 w-3" />
                            <span>
                              {lang === "zh"
                                ? `约 ${currentDayPacing.estimatedSteps.toLocaleString()} 步 · ${
                                    currentDayPacing.level === "intense"
                                      ? "暴走预警"
                                      : currentDayPacing.level === "relaxed"
                                      ? "轻松漫游"
                                      : "节奏适中"
                                  }`
                                : lang === "de"
                                ? `~${currentDayPacing.estimatedSteps.toLocaleString()} Schritte · ${
                                    currentDayPacing.level === "intense"
                                      ? "Intensiv"
                                      : currentDayPacing.level === "relaxed"
                                      ? "Entspannt"
                                      : "Ausgewogen"
                                  }`
                                : `~${currentDayPacing.estimatedSteps.toLocaleString()} steps · ${
                                    currentDayPacing.level === "intense"
                                      ? "Intense"
                                      : currentDayPacing.level === "relaxed"
                                      ? "Relaxed"
                                      : "Balanced"
                                  }`}
                            </span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE3D8] px-3 py-0.5 font-mono-num text-[11px] text-[#6B645C]">
                          <Calendar className="h-3 w-3 text-[#C86D51]" />
                          {currentDayDateMeta.shortDate}
                        </span>
                      </div>
                    </div>
                    <h2 className="mt-1.5 text-xl font-semibold text-[#1C1917]">
                      {currentDayObj.theme}
                    </h2>
                    <p className="mt-2 font-editorial text-sm italic text-[#78716C]">
                      “{currentDayObj.vibeQuote}”
                    </p>

                    {/* Live Weather Forecast & Golden Hour Photo Lighting Strip */}
                    {currentDayWeather ? (
                      <div className="mt-4 pt-3.5 border-t border-[#F0EAE0] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE3D8] px-3 py-1 text-xs font-medium text-[#1C1917]">
                              <span className="text-sm leading-none">
                                {getWeatherEmoji(currentDayWeather.condition)}
                              </span>
                              <span>{getWeatherLabel(currentDayWeather.condition, lang)}</span>
                              {currentDayWeather.tempMin !== null &&
                                currentDayWeather.tempMax !== null && (
                                  <span className="font-mono-num text-[#6B645C] ml-0.5">
                                    {currentDayWeather.tempMin}°–{currentDayWeather.tempMax}°C
                                  </span>
                                )}
                            </span>

                            {currentDayWeather.precipProb !== null && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-num text-[11px] font-medium ${
                                  currentDayWeather.isRainRisk
                                    ? "bg-[#E9F2FA] text-[#2E5B7D] border border-[#C6DCEC]"
                                    : "bg-[#F5F2EC] text-[#6B645C]"
                                }`}
                              >
                                <Umbrella className="h-3 w-3" />
                                {t.rainProbLabel} {currentDayWeather.precipProb}%
                              </span>
                            )}

                            <span className="rounded-full bg-[#F5F2EC] px-2 py-0.5 text-[10px] text-[#8C8378]">
                              {currentDayWeather.source === "forecast"
                                ? t.weatherForecastBadge
                                : currentDayWeather.source === "seasonal"
                                ? t.weatherSeasonalBadge
                                : t.weatherAstroBadge}
                            </span>
                          </div>

                          {/* Exact Golden Hour & Blue Hour Photography Windows */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#EAE3D8] px-2.5 py-1 font-mono-num text-[11px] text-[#6B645C]">
                              <Sunrise className="h-3 w-3 text-[#C86D51]" />
                              {t.sunriseLabel} {currentDayWeather.sunrise}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#F0D4A8] bg-[#FEF6E7] px-2.5 py-1 font-mono-num text-[11px] font-medium text-[#9A5B13]">
                              <Sunset className="h-3 w-3 text-[#D97706]" />
                              {t.goldenHourLabel} {currentDayWeather.eveningGoldenHour}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4DCF0] bg-[#F2F5FC] px-2.5 py-1 font-mono-num text-[11px] font-medium text-[#3B4E82]">
                              <Sparkles className="h-3 w-3 text-[#4F65A6]" />
                              {t.blueHourLabel} {currentDayWeather.blueHour}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-[#78716C]">
                          {getWeatherAdviceText(currentDayWeather, lang)}
                        </p>
                      </div>
                    ) : weatherLoading ? (
                      <div className="mt-4 pt-3.5 border-t border-[#F0EAE0] flex items-center gap-2 text-[11px] text-[#9A9186]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>
                          {lang === "en"
                            ? "Loading live weather & golden hour light…"
                            : lang === "de"
                            ? "Lade Wetter & goldene Stunde…"
                            : "正在同步当日天气与黄金日落光线…"}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Unified Compact Dismissible Smart Advisory Strip (declutters stacked Rain + Meal banners!) */}
                  {!readerMode &&
                    !dismissedAdvisoryDays[activeDay] &&
                    ((currentDayWeather?.isRainRisk && !isRainyActive && currentDayOutdoorCount > 0) ||
                      (currentDayPacing && !currentDayPacing.hasFoodStop && currentDayObj.stops.length >= 3)) && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DDD2] bg-white/95 px-3.5 py-2.5 shadow-2xs no-print">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          {currentDayWeather?.isRainRisk && !isRainyActive && currentDayOutdoorCount > 0 && (
                            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#C6DCEC] bg-[#F1F7FC] pl-3 pr-1.5 py-1 text-[11px] text-[#2B5475]">
                              <CloudRain className="h-3.5 w-3.5 shrink-0 text-[#3B6E96]" />
                              <span className="font-medium">
                                {lang === "zh"
                                  ? `降雨预警${currentDayWeather.precipProb !== null ? ` ${currentDayWeather.precipProb}%` : ""} · ${currentDayOutdoorCount}处户外`
                                  : lang === "de"
                                  ? `Regenrisiko${currentDayWeather.precipProb !== null ? ` ${currentDayWeather.precipProb}%` : ""} · ${currentDayOutdoorCount} Outdoor`
                                  : `Rain Risk${currentDayWeather.precipProb !== null ? ` ${currentDayWeather.precipProb}%` : ""} · ${currentDayOutdoorCount} outdoor`}
                              </span>
                              <button
                                type="button"
                                disabled={rainyLoading}
                                onClick={() => handleToggleRainyMode(activeDay)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#3B5E7A] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#2C485E] transition cursor-pointer disabled:opacity-60"
                              >
                                {rainyLoading ? (
                                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                ) : (
                                  <Umbrella className="h-2.5 w-2.5" />
                                )}
                                <span>{t.rainAlertAction}</span>
                              </button>
                            </div>
                          )}

                          {currentDayPacing && !currentDayPacing.hasFoodStop && currentDayObj.stops.length >= 3 && (
                            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#F0D9B5] bg-[#FEF9EF] pl-3 pr-1.5 py-1 text-[11px] text-[#8E5610]">
                              <Utensils className="h-3 w-3 shrink-0 text-[#C86D51]" />
                              <span className="font-medium">
                                {lang === "zh"
                                  ? "暂未安排美食站"
                                  : lang === "de"
                                  ? "Keine Essenspause"
                                  : "No meal stop yet"}
                              </span>
                              <button
                                type="button"
                                disabled={insertingMeal}
                                onClick={handleQuickInsertMeal}
                                className="inline-flex items-center gap-0.5 rounded-full bg-[#C86D51] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#B25A3F] transition cursor-pointer disabled:opacity-60"
                              >
                                {insertingMeal ? (
                                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                ) : (
                                  <Plus className="h-2.5 w-2.5" />
                                )}
                                <span>
                                  {lang === "zh"
                                    ? "顺路插美食"
                                    : lang === "de"
                                    ? "Restaurant +"
                                    : "Add Meal"}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDismissedAdvisoryDays((prev) => ({ ...prev, [activeDay]: true }))
                          }
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#9A9186] hover:bg-[#F2ECE3] hover:text-[#1C1917] transition cursor-pointer"
                          title={lang === "zh" ? "收起当日提醒" : "Dismiss tips"}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                  {/* Multi-City Intercity Transfer Banner (Rail / Flight leg between cities!) */}
                  {currentDayObj.intercityTransfer && (
                    <div className="rounded-3xl border border-[#D8CEBF] bg-[#1C1917] px-5 py-4 text-[#FAF7F2] shadow-sm space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          {currentDayObj.intercityTransfer.mode === "flight" ? (
                            <Plane className="h-4 w-4 text-[#F1B8A5]" />
                          ) : (
                            <TrainFront className="h-4 w-4 text-[#F1B8A5]" />
                          )}
                          <span>
                            {lang === "zh"
                              ? `跨城交通衔接：${currentDayObj.intercityTransfer.fromCity} → ${currentDayObj.intercityTransfer.toCity}`
                              : lang === "de"
                              ? `Intercity-Transfer: ${currentDayObj.intercityTransfer.fromCity} → ${currentDayObj.intercityTransfer.toCity}`
                              : `Intercity Transfer: ${currentDayObj.intercityTransfer.fromCity} → ${currentDayObj.intercityTransfer.toCity}`}
                          </span>
                        </div>
                        <span className="rounded-full bg-white/15 px-3 py-0.5 font-mono-num text-[11px] text-[#F1B8A5]">
                          {currentDayObj.intercityTransfer.durationLabel} ·{" "}
                          {currentDayObj.intercityTransfer.distanceKm} km
                        </span>
                      </div>
                      <p className="text-xs text-white/75 leading-relaxed">
                        {currentDayObj.intercityTransfer.tip}
                      </p>
                    </div>
                  )}

                  {/* Hotel Depart Commute Pill (above Stop 01 when Hotel Anchor is set) */}
                  {activeTrip.hotel && hotelToFirstTransit && currentDayObj.stops[0] && (
                    <div className="flex items-center gap-3 pl-6 sm:pl-7 no-print">
                      <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D4E2D6] bg-[#F3F8F4] px-3.5 py-1.5 text-[11px] text-[#3B5940]">
                        <BedDouble className="h-3.5 w-3.5 text-[#586F5B]" />
                        <span className="font-medium">
                          {lang === "zh"
                            ? `从酒店出发（${activeTrip.hotel.name}）→ 第 1 站`
                            : lang === "de"
                            ? `Ab Hotel (${activeTrip.hotel.name}) → Stopp 01`
                            : `Depart Hotel (${activeTrip.hotel.name}) → Stop 01`}
                        </span>
                        <span className="font-mono-num opacity-85">· {hotelToFirstTransit.label}</span>
                        <a
                          href={`https://maps.apple.com/?saddr=${activeTrip.hotel.lat},${activeTrip.hotel.lng}&daddr=${currentDayObj.stops[0].lat},${currentDayObj.stops[0].lng}&dirflg=${
                            hotelToFirstTransit.mode === "walk"
                              ? "w"
                              : hotelToFirstTransit.mode === "transit"
                              ? "r"
                              : "d"
                          }`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 border-l border-[#C5D8C8] pl-2 text-[10px] font-semibold text-[#586F5B] hover:underline"
                        >
                          {t.transitDirectionsLabel}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Timeline Stop Cards + Inter-Stop Real Transit Connectors */}
                  <div className="relative space-y-2 pl-1 sm:pl-2">
                    {currentDayObj.stops.map((stop, idx) => {
                      const isSelected = selectedStopId === stop.id;
                      const isChecked = checkedStopIdSet.has(stop.id);
                      const isDragging = draggedStopId === stop.id;
                      const isDragTarget = dragOverStopId === stop.id && draggedStopId !== stop.id;
                      const isSwapping = swappingStopId === stop.id;
                      const catStyle = CATEGORY_ICON_STYLE[stop.category] || CATEGORY_ICON_STYLE.sight;
                      const catLabel = t.stopCategories[stop.category] || t.stopCategories.sight;
                      const advisory = getLandmarkAdvisory(stop, currentDayDateMeta.weekday, lang);
                      const photoLightMatch = getStopPhotoLightHighlight(
                        stop.time,
                        stop.duration,
                        currentDayWeather
                      );

                      // Find an open day in the current trip for 1-click closed-day fix
                      const suggestedOpenDay = advisory.isClosedOnDate
                        ? activeTrip.days.find((d) => {
                            if (d.day === activeDay) return false;
                            const m = getDayDateMeta(activeStartDate, d.day, lang);
                            return !advisory.closedWeekdays.includes(m.weekday);
                          })?.day
                        : undefined;

                      const nextStop = currentDayObj.stops[idx + 1];
                      const transitToNext = nextStop
                        ? computeTransitSegment(stop, nextStop, lang)
                        : null;

                      return (
                        <React.Fragment key={stop.id}>
                          <div
                            draggable
                            onDragStart={() => setDraggedStopId(stop.id)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragOverStopId !== stop.id) setDragOverStopId(stop.id);
                            }}
                            onDragLeave={() => {
                              if (dragOverStopId === stop.id) setDragOverStopId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedStopId) {
                                const fromIdx = currentDayObj.stops.findIndex(
                                  (s) => s.id === draggedStopId
                                );
                                if (fromIdx >= 0 && fromIdx !== idx) {
                                  handleReorderStops(currentDayObj.day, fromIdx, idx);
                                }
                              }
                              setDraggedStopId(null);
                              setDragOverStopId(null);
                            }}
                            onDragEnd={() => {
                              setDraggedStopId(null);
                              setDragOverStopId(null);
                            }}
                            onClick={() => setSelectedStopId(stop.id)}
                            className={`group relative flex gap-3 sm:gap-4 rounded-3xl border p-4 sm:p-5 transition-all cursor-pointer ${
                              isDragging
                                ? "opacity-55 scale-[0.99] border-dashed border-[#C86D51]"
                                : isDragTarget
                                ? "border-[#C86D51] bg-[#FFFDFB] ring-2 ring-[#C86D51]/30"
                                : isChecked
                                ? "border-[#CFE0D2] bg-[#F8FBF9] opacity-80"
                                : isSelected
                                ? "border-[#C86D51] bg-white ring-2 ring-[#C86D51]/15 shadow-[0_14px_34px_rgba(200,109,81,0.12)]"
                                : "border-[#EAE3D8] bg-white hover:border-[#D4C8B8] hover:shadow-[0_10px_28px_rgba(38,30,22,0.05)]"
                            }`}
                          >
                            {/* Left Column: Drag Handle (hidden in Pure Reader) + Numbered Node + Check-in + Up/Down */}
                            <div className="relative z-10 flex flex-col items-center gap-1.5">
                              {!readerMode && (
                                <div
                                  className="text-[#C6BCB0] hover:text-[#1C1917] cursor-grab active:cursor-grabbing no-print"
                                  title={t.dragToReorderTitle}
                                >
                                  <GripVertical className="h-4 w-4" />
                                </div>
                              )}

                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono-num text-xs font-bold transition ${
                                  isChecked
                                    ? "bg-[#586F5B] text-white"
                                    : isSelected
                                    ? "bg-[#C86D51] text-white scale-110 shadow-md"
                                    : "bg-[#1C1917] text-[#FAF7F2] group-hover:bg-[#C86D51]"
                                }`}
                              >
                                {isChecked ? "✓" : String(idx + 1).padStart(2, "0")}
                              </div>

                              {/* Quick On-Trip Check-in Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleCheckInStop(stop.id);
                                }}
                                className={`flex h-6 w-6 items-center justify-center rounded-full transition cursor-pointer no-print ${
                                  isChecked
                                    ? "text-[#586F5B]"
                                    : onTripMode
                                    ? "text-[#8C8378] hover:text-[#586F5B]"
                                    : "text-[#C6BCB0] opacity-0 group-hover:opacity-100 hover:text-[#586F5B]"
                                }`}
                                title={
                                  lang === "zh"
                                    ? isChecked
                                      ? "取消已打卡"
                                      : "标记为已打卡"
                                    : isChecked
                                    ? "Uncheck stop"
                                    : "Mark visited"
                                }
                              >
                                {isChecked ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <Circle className="h-4 w-4" />
                                )}
                              </button>

                              {/* Accessible Up/Down quick reorder controls (hidden in Pure Reader) */}
                              {!readerMode && (
                                <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity no-print">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReorderStops(currentDayObj.day, idx, idx - 1);
                                    }}
                                    className="flex h-5 w-5 items-center justify-center rounded-full text-[#8C8378] hover:bg-[#F2ECE3] hover:text-[#1C1917] disabled:opacity-25 cursor-pointer"
                                    aria-label="Move up"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === currentDayObj.stops.length - 1}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReorderStops(currentDayObj.day, idx, idx + 1);
                                    }}
                                    className="flex h-5 w-5 items-center justify-center rounded-full text-[#8C8378] hover:bg-[#F2ECE3] hover:text-[#1C1917] disabled:opacity-25 cursor-pointer"
                                    aria-label="Move down"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-2.5">
                              {/* Closed-Day Red Alert Banner */}
                              {advisory.isClosedOnDate && advisory.closedWarningText && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F2C7BF] bg-[#FDF2F0] px-3.5 py-2 text-xs text-[#B63A24]"
                                >
                                  <span className="flex items-center gap-1.5 font-medium">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    {advisory.closedWarningText}
                                  </span>
                                  {suggestedOpenDay && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleMoveStopToDay(
                                          currentDayObj.day,
                                          stop.id,
                                          suggestedOpenDay
                                        )
                                      }
                                      className="rounded-full bg-[#B63A24] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#932C1A] transition cursor-pointer"
                                    >
                                      {t.moveToOpenDayBtn} (
                                      {lang === "zh"
                                        ? `第 ${suggestedOpenDay} 天`
                                        : lang === "de"
                                        ? `Tag ${suggestedOpenDay}`
                                        : `Day ${suggestedOpenDay}`}
                                      )
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Top Meta Row */}
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                  <span className="font-mono-num text-xs font-semibold text-[#1C1917]">
                                    {stop.time}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[11px] text-[#8C8378]">
                                    <Clock className="h-3 w-3" />
                                    {stop.duration}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${catStyle.badgeClass}`}
                                  >
                                    {catStyle.icon}
                                    {catLabel}
                                  </span>
                                  {advisory.bookingRecommended && advisory.bookingBadgeText && (
                                    <a
                                      href={`https://www.bing.com/search?q=${encodeURIComponent(
                                        `${stop.title} ${currentDayObj.cityName || activeTrip.destination} official tickets booking`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 rounded-full border border-[#F0D9B5] bg-[#FEF7EA] px-2.5 py-0.5 text-[10px] font-medium text-[#9B6318] hover:bg-[#FCECC9] hover:border-[#D9A75A] transition"
                                      title={
                                        lang === "zh"
                                          ? "点击直达搜索官方预约 / 购票入口"
                                          : lang === "de"
                                          ? "Offizielle Tickets online suchen"
                                          : "Search official ticket booking"
                                      }
                                    >
                                      <Ticket className="h-3 w-3" />
                                      <span>{advisory.bookingBadgeText}</span>
                                      <ExternalLink className="h-2.5 w-2.5 opacity-75" />
                                    </a>
                                  )}
                                  {photoLightMatch === "golden" && currentDayWeather && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F2CF94] bg-[#FFF4DE] px-2.5 py-0.5 text-[10px] font-medium text-[#A1580A]">
                                      <Sunset className="h-3 w-3 text-[#D97706]" />
                                      {t.stopGoldenLightBadge} · {currentDayWeather.eveningGoldenHour}
                                    </span>
                                  )}
                                  {photoLightMatch === "blue" && currentDayWeather && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#CFD9F2] bg-[#EFF4FF] px-2.5 py-0.5 text-[10px] font-medium text-[#374B87]">
                                      <Sparkles className="h-3 w-3 text-[#4F65A6]" />
                                      {t.stopBlueLightBadge} · {currentDayWeather.blueHour}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono-num text-xs font-medium text-[#6B645C]">
                                    {stop.estimatedCost > 0
                                      ? formatMoney(stop.estimatedCost, currency)
                                      : t.freeLabel}
                                  </span>
                                  {!readerMode && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteStop(currentDayObj.day, stop.id);
                                      }}
                                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#B1A89D] opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition cursor-pointer no-print"
                                      title={t.removeStopTitle}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Realistic Landmark Photo + Core Info Row */}
                              <div className="flex flex-col sm:flex-row gap-4">
                                <div className="relative h-44 sm:h-32 sm:w-48 shrink-0 overflow-hidden rounded-2xl bg-[#EFEAE2] border border-[#EAE3D8]">
                                  <LandmarkPhoto
                                    src={stop.imageUrl}
                                    landmarkQuery={stop.landmarkQuery}
                                    lang={lang}
                                    alt={stop.title}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  />
                                </div>

                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <h3 className="text-base font-semibold text-[#1C1917] group-hover:text-[#C86D51] transition-colors">
                                    {stop.title}
                                  </h3>
                                  {stop.subtitle && (
                                    <p className="font-editorial text-xs text-[#9A9186] tracking-wide">
                                      {stop.subtitle}
                                    </p>
                                  )}
                                  <p className="text-xs sm:text-sm leading-relaxed text-[#57514A]">
                                    {stop.description}
                                  </p>
                                </div>
                              </div>

                              {/* Realistic Photo Tip Callout */}
                              <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFE8DC] px-3.5 py-2.5 text-xs text-[#6B645C]">
                                <span className="font-semibold text-[#C86D51] mr-1.5">
                                  {t.photoTipLabel}
                                </span>
                                {stop.photoTip}
                              </div>

                              {/* Personal Booking Code / Custom Note Callout */}
                              {stop.personalNote && editingStopId !== stop.id && (
                                <div className="flex items-start gap-2 rounded-2xl border border-[#D4E2D6] bg-[#F4F9F5] px-3.5 py-2 text-xs text-[#38543D]">
                                  <StickyNote className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#586F5B]" />
                                  <div>
                                    <span className="font-semibold mr-1.5">
                                      {lang === "zh"
                                        ? "我的备忘 / 预约码："
                                        : lang === "de"
                                        ? "Notiz / Buchungscode:"
                                        : "My Note / Booking Ref:"}
                                    </span>
                                    <span>{stop.personalNote}</span>
                                  </div>
                                </div>
                              )}

                              {/* Inline Stop Editor Panel (Lock Time, Duration, Cost, Personal Memo) */}
                              {editingStopId === stop.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="rounded-2xl border border-[#DFD2C2] bg-[#FFFBF7] p-3.5 space-y-2.5 no-print"
                                >
                                  <div className="grid grid-cols-3 gap-2">
                                    <div>
                                      <label className="text-[10px] font-medium text-[#8C8378]">
                                        {lang === "zh" ? "出发时间" : lang === "de" ? "Uhrzeit" : "Time"}
                                      </label>
                                      <input
                                        type="time"
                                        value={editTime}
                                        onChange={(e) => setEditTime(e.target.value)}
                                        className="mt-0.5 w-full rounded-xl border border-[#EAE3D8] bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-medium text-[#8C8378]">
                                        {lang === "zh" ? "停留时长" : lang === "de" ? "Dauer" : "Duration"}
                                      </label>
                                      <input
                                        type="text"
                                        value={editDuration}
                                        onChange={(e) => setEditDuration(e.target.value)}
                                        className="mt-0.5 w-full rounded-xl border border-[#EAE3D8] bg-white px-2.5 py-1.5 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-medium text-[#8C8378]">
                                        {lang === "zh"
                                          ? `预估花费 (${curMeta.symbol})`
                                          : `Cost (${curMeta.symbol})`}
                                      </label>
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        value={editCostDisplay}
                                        onChange={(e) =>
                                          setEditCostDisplay(e.target.value.replace(/[^\d]/g, ""))
                                        }
                                        className="mt-0.5 w-full rounded-xl border border-[#EAE3D8] bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-[10px] font-medium text-[#8C8378]">
                                      {lang === "zh"
                                        ? "我的备忘 / 门票订单号 / 餐厅预约备注"
                                        : lang === "de"
                                        ? "Eigene Notiz / Buchungscode / Reservierung"
                                        : "Personal Memo / Ticket Booking Code / Restaurant Note"}
                                    </label>
                                    <input
                                      type="text"
                                      value={editNote}
                                      onChange={(e) => setEditNote(e.target.value)}
                                      placeholder={
                                        lang === "zh"
                                          ? "例如：已抢 10:30 场次，确认码 #ROAM-8821，记得带护照原件"
                                          : lang === "de"
                                          ? "z. B. Zeitfenster 10:30 gebucht, Code #ROAM-8821"
                                          : "e.g. Timed entry 10:30 booked, ref #ROAM-8821"
                                      }
                                      className="mt-0.5 w-full rounded-xl border border-[#EAE3D8] bg-white px-3 py-1.5 text-xs text-[#1C1917] outline-none focus:border-[#C86D51]"
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingStopId(null)}
                                      className="rounded-full border border-[#EAE3D8] bg-white px-3 py-1 text-[11px] text-[#6B645C] hover:text-[#1C1917] cursor-pointer"
                                    >
                                      {lang === "zh" ? "取消" : lang === "de" ? "Abbrechen" : "Cancel"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEditStop(currentDayObj.day, stop.id)}
                                      className="rounded-full bg-[#1C1917] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[#C86D51] transition cursor-pointer"
                                    >
                                      {lang === "zh" ? "保存修改" : lang === "de" ? "Speichern" : "Save"}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Bottom Controls: Tags + Edit + Swap Nearby + Move to Day */}
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="flex flex-wrap items-center justify-between gap-2 pt-0.5"
                              >
                                <div className="flex flex-wrap gap-1.5">
                                  {stop.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-full bg-[#F2ECE3]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#6B645C]"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>

                                {!readerMode ? (
                                  <div className="flex flex-wrap items-center gap-1.5 no-print">
                                    {/* Inline Stop Edit Button */}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        editingStopId === stop.id
                                          ? setEditingStopId(null)
                                          : handleStartEditStop(stop)
                                      }
                                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                                        editingStopId === stop.id
                                          ? "border-[#1C1917] bg-[#1C1917] text-white"
                                          : "border-[#E5DDD2] bg-white text-[#57514A] hover:border-[#C86D51] hover:text-[#C86D51]"
                                      }`}
                                    >
                                      <Pencil className="h-3 w-3" />
                                      <span>
                                        {lang === "zh" ? "编辑" : lang === "de" ? "Bearbeiten" : "Edit"}
                                      </span>
                                    </button>

                                    {/* Swap Nearby Classic Landmark Button */}
                                    <button
                                      type="button"
                                      disabled={Boolean(swappingStopId)}
                                      onClick={() =>
                                        handleSwapNearbyLandmark(currentDayObj.day, stop)
                                      }
                                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#57514A] hover:border-[#C86D51] hover:bg-[#F8ECE8] hover:text-[#C86D51] transition disabled:opacity-50 cursor-pointer"
                                    >
                                      <RefreshCw
                                        className={`h-3 w-3 ${isSwapping ? "animate-spin" : ""}`}
                                      />
                                      <span>{t.swapNearbyBtn}</span>
                                    </button>

                                    {/* Quick Cross-Day Move Selector */}
                                    {activeTrip.days.length > 1 && (
                                      <select
                                        value={currentDayObj.day}
                                        onChange={(e) =>
                                          handleMoveStopToDay(
                                            currentDayObj.day,
                                            stop.id,
                                            Number(e.target.value)
                                          )
                                        }
                                        className="rounded-full border border-[#E5DDD2] bg-white px-2.5 py-1 text-[11px] text-[#6B645C] outline-none hover:border-[#C86D51] cursor-pointer"
                                        aria-label={t.moveToDayLabel}
                                      >
                                        {activeTrip.days.map((dOpt) => (
                                          <option key={dOpt.day} value={dOpt.day}>
                                            {dOpt.day === currentDayObj.day
                                              ? `${t.moveToDayLabel}…`
                                              : lang === "zh"
                                              ? `${t.moveToDayLabel}第 ${dOpt.day} 天`
                                              : lang === "de"
                                              ? `${t.moveToDayLabel} 0${dOpt.day}`
                                              : `${t.moveToDayLabel} Day 0${dOpt.day}`}
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </div>
                                ) : (
                                  <a
                                    href={`https://maps.apple.com/?ll=${stop.lat},${stop.lng}&q=${encodeURIComponent(stop.title)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1 text-[11px] font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition no-print"
                                  >
                                    <Navigation className="h-3 w-3" />
                                    <span>{t.mapNavigate}</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Inter-Stop Real Transit Connector Pill */}
                          {transitToNext && nextStop && (
                            <div className="relative flex items-center gap-3 py-1 pl-6 sm:pl-7">
                              <div className="h-7 w-px border-l border-dashed border-[#D3C7B8]" />
                              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE3D8] bg-[#FAF7F2]/95 px-3 py-1 text-[11px] text-[#6B645C] shadow-2xs">
                                {transitToNext.mode === "walk" ? (
                                  <Footprints className="h-3 w-3 text-[#586F5B]" />
                                ) : transitToNext.mode === "transit" ? (
                                  <TrainFront className="h-3 w-3 text-[#C86D51]" />
                                ) : (
                                  <Car className="h-3 w-3 text-[#6B645C]" />
                                )}
                                <span className="font-mono-num">{transitToNext.label}</span>
                                <a
                                  href={`https://maps.apple.com/?saddr=${stop.lat},${stop.lng}&daddr=${nextStop.lat},${nextStop.lng}&dirflg=${
                                    transitToNext.mode === "walk"
                                      ? "w"
                                      : transitToNext.mode === "transit"
                                      ? "r"
                                      : "d"
                                  }`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 border-l border-[#E0D7CA] pl-2 text-[10px] font-medium text-[#C86D51] hover:underline no-print"
                                >
                                  {t.transitDirectionsLabel}
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              </div>
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Hotel Return Commute Pill (below last stop when Hotel Anchor is set) */}
                  {activeTrip.hotel && lastToHotelTransit && currentDayObj.stops.length > 0 && (
                    <div className="flex items-center gap-3 pl-6 sm:pl-7 no-print">
                      <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D4E2D6] bg-[#F3F8F4] px-3.5 py-1.5 text-[11px] text-[#3B5940]">
                        <BedDouble className="h-3.5 w-3.5 text-[#586F5B]" />
                        <span className="font-medium">
                          {lang === "zh"
                            ? `结束返回酒店（${activeTrip.hotel.name}）`
                            : lang === "de"
                            ? `Zurück zum Hotel (${activeTrip.hotel.name})`
                            : `Return to Hotel (${activeTrip.hotel.name})`}
                        </span>
                        <span className="font-mono-num opacity-85">· {lastToHotelTransit.label}</span>
                      </div>
                    </div>
                  )}

                  {/* Bottom Day Switcher & Prev/Next Day Pager */}
                  {activeTrip.days.length > 1 && (
                    <div className="rounded-3xl border border-[#EAE3D8] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(38,30,22,0.03)] space-y-3.5 no-print">
                      {/* Quick Day Pills */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#8C8378]">
                          {t.jumpToDayLabel}
                        </span>
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                          {activeTrip.days.map((d) => {
                            const active = d.day === activeDay;
                            const dMeta = getDayDateMeta(activeStartDate, d.day, lang);
                            const dWeather = weatherByDay[d.day];
                            const hasClosureAlert = d.stops.some(
                              (s) => getLandmarkAdvisory(s, dMeta.weekday, lang).isClosedOnDate
                            );
                            return (
                              <button
                                key={d.day}
                                type="button"
                                onClick={() => handleSelectDay(d.day, true)}
                                className={`relative shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                                  active
                                    ? "border-[#C86D51] bg-[#C86D51] text-white shadow-xs"
                                    : "border-[#EAE3D8] bg-[#FAF7F2] text-[#57514A] hover:border-[#C86D51] hover:bg-white"
                                }`}
                              >
                                <span className="font-mono-num mr-1">
                                  {lang === "zh"
                                    ? `第 ${d.day} 天`
                                    : lang === "de"
                                    ? `TAG 0${d.day}`
                                    : `DAY 0${d.day}`}
                                </span>
                                <span className="opacity-80 text-[10px]">· {dMeta.weekdayLabel}</span>
                                {dWeather && (
                                  <span
                                    className={`ml-1 font-mono-num text-[10px] ${
                                      active ? "text-white/95" : "text-[#6B645C]"
                                    }`}
                                  >
                                    {getWeatherEmoji(dWeather.condition)}
                                    {dWeather.tempMax !== null ? `${dWeather.tempMax}°` : ""}
                                  </span>
                                )}
                                {hasClosureAlert && (
                                  <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-amber-300 ring-2 ring-red-500" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Prominent Prev / Next Day Navigation Buttons */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5 border-t border-[#F2ECE3]">
                        {prevDayObj ? (
                          <button
                            type="button"
                            onClick={() => handleSelectDay(prevDayObj.day, true)}
                            className="group flex items-center gap-3 rounded-2xl border border-[#EAE3D8] bg-[#FAF7F2]/75 px-4 py-3 text-left hover:border-[#C86D51] hover:bg-white transition cursor-pointer"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-[#EAE3D8] text-[#57514A] group-hover:border-[#C86D51] group-hover:text-[#C86D51] transition">
                              <ArrowLeft className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-[#8C8378]">
                                {t.prevDayLabel} ·{" "}
                                {lang === "zh"
                                  ? `第 ${prevDayObj.day} 天`
                                  : lang === "de"
                                  ? `Tag 0${prevDayObj.day}`
                                  : `Day 0${prevDayObj.day}`}
                              </p>
                              <p className="truncate text-xs font-semibold text-[#1C1917] group-hover:text-[#C86D51] transition-colors">
                                {prevDayObj.theme}
                              </p>
                            </div>
                          </button>
                        ) : (
                          <div className="hidden sm:block" />
                        )}

                        {nextDayObj ? (
                          <button
                            type="button"
                            onClick={() => handleSelectDay(nextDayObj.day, true)}
                            className="group flex items-center justify-between gap-3 rounded-2xl bg-[#1C1917] px-4 py-3 text-left text-[#FAF7F2] hover:bg-[#C86D51] transition shadow-xs cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-white/75">
                                {t.nextDayLabel} ·{" "}
                                {lang === "zh"
                                  ? `第 ${nextDayObj.day} 天`
                                  : lang === "de"
                                  ? `Tag 0${nextDayObj.day}`
                                  : `Day 0${nextDayObj.day}`}
                              </p>
                              <p className="truncate text-xs font-semibold text-white">
                                {nextDayObj.theme}
                              </p>
                            </div>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white group-hover:translate-x-0.5 transition">
                              <ArrowRight className="h-4 w-4" />
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("budget");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="group flex items-center justify-between gap-3 rounded-2xl border border-[#C86D51]/35 bg-[#FDF7F4] px-4 py-3 text-left hover:bg-[#C86D51] hover:text-white transition cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-[#C86D51] group-hover:text-white/85">
                                {lang === "zh"
                                  ? `已看完全部 ${activeTrip.days.length} 天行程`
                                  : lang === "de"
                                  ? `Alle ${activeTrip.days.length} Tage angesehen`
                                  : `End of ${activeTrip.days.length}-day itinerary`}
                              </p>
                              <p className="truncate text-xs font-semibold text-[#1C1917] group-hover:text-white">
                                {t.lastDayBudgetCta}
                              </p>
                            </div>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C86D51]/15 text-[#C86D51] group-hover:bg-white/20 group-hover:text-white transition">
                              <ArrowRight className="h-4 w-4" />
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Quick Inline AI Chat Bridge (hidden in Pure Reader mode) */}
                  {!readerMode && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!quickInlineAsk.trim()) return;
                        const txt = quickInlineAsk.trim();
                        setQuickInlineAsk("");
                        setActiveTab("chat");
                        handleSendChat(txt);
                      }}
                      className="flex items-center gap-2 rounded-2xl border border-[#EAE3D8] bg-white p-2.5 shadow-xs no-print"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8ECE8] text-[#C86D51]">
                        <Wand2 className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={quickInlineAsk}
                        onChange={(e) => setQuickInlineAsk(e.target.value)}
                        placeholder={t.inlineChatPlaceholder(activeDay)}
                        className="flex-1 bg-transparent text-xs sm:text-sm text-[#1C1917] placeholder:text-[#9A9186] outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
                      >
                        {t.inlineChatBtn}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 1B: MULTI-DAY OVERVIEW BOARD (CROSS-DAY DRAG & DROP) */}
              {activeTab === "overview" && (
                <OverviewBoard
                  trip={activeTrip}
                  lang={lang}
                  currency={currency}
                  startDate={activeStartDate}
                  weatherByDay={weatherByDay}
                  checkedIds={checkedStopIdSet}
                  onJumpToDay={(dayNum) => {
                    setActiveDay(dayNum);
                    setActiveTab("itinerary");
                  }}
                  onMoveStopCrossDay={(fromDay, stopId, toDay) =>
                    handleMoveStopToDay(fromDay, stopId, toDay)
                  }
                  onSelectStopOnMap={(stopId, dayNum) => {
                    setActiveDay(dayNum);
                    setSelectedStopId(stopId);
                  }}
                />
              )}

              {/* TAB 2: MULTI-CURRENCY CUSTOM BUDGET */}
              {activeTab === "budget" && (
                <BudgetPanel
                  trip={activeTrip}
                  lang={lang}
                  currency={currency}
                  onUpdateBudget={handleUpdateBudget}
                  onAutoScaleToTarget={handleAutoScaleBudget}
                />
              )}

              {/* TAB 3: CHECKLIST + OFFLINE FLIGHT & HOTEL VAULT */}
              {activeTab === "checklist" && (
                <ChecklistPanel
                  trip={activeTrip}
                  lang={lang}
                  onUpdateChecklist={handleUpdateChecklist}
                  onUpdateTravelVault={handleUpdateTravelVault}
                />
              )}

              {/* TAB 4: AI CHAT COPILOT */}
              {activeTab === "chat" && (
                <AiChatCopilot
                  messages={chatMessages}
                  activeDay={activeDay}
                  lang={lang}
                  loading={chatLoading}
                  onSendMessage={handleSendChat}
                />
              )}
            </div>

            {/* Right 5 cols: Sticky Interactive Map */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 no-print">
              <TripMap
                trip={activeTrip}
                lang={lang}
                activeDay={activeDay}
                selectedStopId={selectedStopId}
                onSelectStop={(stopId, dayNum) => {
                  if (dayNum && dayNum !== activeDay) {
                    setActiveDay(dayNum);
                  }
                  setSelectedStopId(stopId);
                }}
              />
            </div>
          </section>
        </main>
      )}

      {/* Drawers & Modals */}
      <SavedTripsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        lang={lang}
        currency={currency}
        trips={savedTrips}
        activeTripId={activeTrip?.id}
        onSelectTrip={openTripWorkspace}
        onDeleteTrip={handleDeleteSavedTrip}
        onImportTrip={handleImportTrip}
      />

      {activeTrip && (
        <ShareExportModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          trip={activeTrip}
          lang={lang}
          currency={currency}
        />
      )}

      <ApiSettingsModal
        open={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        lang={lang}
        config={apiConfig}
        onSave={handleSaveApiConfig}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] shadow-xl no-print">
          {toast}
        </div>
      )}
    </div>
  );
}
