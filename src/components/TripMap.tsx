"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Compass, ExternalLink, Layers, MapPin, Navigation } from "lucide-react";
import { Lang, TripPlan, TripStop } from "@/types/trip";
import { I18N } from "@/lib/i18n";
import { LandmarkPhoto } from "./LandmarkPhoto";

interface TripMapProps {
  trip: TripPlan;
  lang: Lang;
  activeDay: number;
  selectedStopId: string | null;
  onSelectStop: (stopId: string, dayNum?: number) => void;
}

type MapTileMode = "auto" | "esri" | "amap" | "osm";
type ResolvedTileSource = "esri" | "amap" | "osm";

// Rough bounding check for Mainland China (excluding HK/Macau/Taiwan where WGS-84/Amap alignment differs slightly)
function isInMainlandChina(lat: number, lng: number): boolean {
  if (lng < 73.5 || lng > 135.1 || lat < 18.1 || lat > 53.6) return false;
  // Exclude Taiwan
  if (lat >= 21.8 && lat <= 25.4 && lng >= 119.3 && lng <= 122.1) return false;
  // Exclude Hong Kong & Macau
  if (lat >= 22.1 && lat <= 22.58 && lng >= 113.45 && lng <= 114.5) return false;
  return true;
}

// Standard WGS-84 -> GCJ-02 transform so Amap (高德) tiles align accurately with WGS-84 pins in Mainland China
function wgs84ToGcj02(lat: number, lng: number): [number, number] {
  if (!isInMainlandChina(lat, lng)) return [lat, lng];
  const a = 6378245.0;
  const ee = 0.006693421622965943;
  const x = lng - 105.0;
  const y = lat - 35.0;

  let dLat =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x)) +
    ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0 +
    ((20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin((y / 3.0) * Math.PI)) * 2.0) / 3.0 +
    ((160.0 * Math.sin((y / 12.0) * Math.PI) + 320.0 * Math.sin((y * Math.PI) / 30.0)) * 2.0) / 3.0;

  let dLng =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x)) +
    ((20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0) / 3.0 +
    ((20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin((x / 3.0) * Math.PI)) * 2.0) / 3.0 +
    ((150.0 * Math.sin((x / 12.0) * Math.PI) + 300.0 * Math.sin((x / 30.0) * Math.PI)) * 2.0) / 3.0;

  const radLat = (lat / 180.0) * Math.PI;
  let magic = Math.sin(radLat);
  magic = 1 - ee * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((a * (1 - ee)) / (magic * sqrtMagic)) * Math.PI);
  dLng = (dLng * 180.0) / ((a / sqrtMagic) * Math.cos(radLat) * Math.PI);
  return [lat + dLat, lng + dLng];
}

function createTileLayer(source: ResolvedTileSource): L.TileLayer {
  if (source === "amap") {
    return L.tileLayer(
      "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
      {
        subdomains: ["1", "2", "3", "4"],
        attribution: "&copy; 高德地图",
        maxZoom: 18,
      }
    );
  }
  if (source === "osm") {
    return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    });
  }
  // Esri World Street Map: crisp global street map, WGS-84 exact, accessible in China without VPN
  return L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "&copy; Esri World Street Map",
      maxZoom: 18,
    }
  );
}

export default function TripMap({
  trip,
  lang,
  activeDay,
  selectedStopId,
  onSelectStop,
}: TripMapProps) {
  const t = I18N[lang];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [showAllDays, setShowAllDays] = useState(false);
  const [tileMode, setTileMode] = useState<MapTileMode>("auto");

  const visibleStops = useMemo(() => {
    if (showAllDays) {
      return trip.days.flatMap((d) =>
        d.stops.map((stop, idx) => ({
          stop,
          dayNum: d.day,
          label: `D${d.day}`,
          index: idx + 1,
        }))
      );
    }
    const dayObj = trip.days.find((d) => d.day === activeDay) || trip.days[0];
    if (!dayObj) return [];
    return dayObj.stops.map((stop, idx) => ({
      stop,
      dayNum: dayObj.day,
      label: String(idx + 1).padStart(2, "0"),
      index: idx + 1,
    }));
  }, [trip, activeDay, showAllDays]);

  // Auto-select Amap for Mainland China cities and Esri World Street Map for global cities (both VPN-free!)
  const resolvedTileSource: ResolvedTileSource = useMemo(() => {
    if (tileMode !== "auto") return tileMode;
    const refStop = visibleStops[0]?.stop;
    const refLat = refStop ? refStop.lat : trip.center.lat;
    const refLng = refStop ? refStop.lng : trip.center.lng;
    return isInMainlandChina(refLat, refLng) ? "amap" : "esri";
  }, [tileMode, visibleStops, trip.center.lat, trip.center.lng]);

  const projectCoord = useCallback(
    (lat: number, lng: number): [number, number] => {
      return resolvedTileSource === "amap" ? wgs84ToGcj02(lat, lng) : [lat, lng];
    },
    [resolvedTileSource]
  );

  const selectedStop: TripStop | null = useMemo(() => {
    if (selectedStopId) {
      for (const d of trip.days) {
        const found = d.stops.find((s) => s.id === selectedStopId);
        if (found) return found;
      }
    }
    return visibleStops[0]?.stop || null;
  }, [selectedStopId, trip.days, visibleStops]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = projectCoord(trip.center.lat, trip.center.lng);
    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: trip.center.zoom || 12,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    const initialTile = createTileLayer(resolvedTileSource).addTo(map);
    tileLayerRef.current = initialTile;

    L.control.zoom({ position: "topright" }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Swap tile layer seamlessly when switching between domestic/overseas cities or manual map style
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    tileLayerRef.current = createTileLayer(resolvedTileSource).addTo(map);
  }, [resolvedTileSource]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (visibleStops.length === 0) return;

    const latLngs: [number, number][] = visibleStops.map(({ stop }) =>
      projectCoord(stop.lat, stop.lng)
    );

    // Hotel Anchor Marker & Hotel-to-First / Last-to-Hotel dashed sage connectors
    if (trip.hotel) {
      const hCoord = projectCoord(trip.hotel.lat, trip.hotel.lng);
      if (!showAllDays && latLngs.length >= 1) {
        L.polyline([hCoord, latLngs[0]], {
          color: "#586F5B",
          weight: 2.2,
          opacity: 0.75,
          dashArray: "4 7",
        }).addTo(group);
        if (latLngs.length >= 2) {
          L.polyline([latLngs[latLngs.length - 1], hCoord], {
            color: "#586F5B",
            weight: 2,
            opacity: 0.55,
            dashArray: "4 7",
          }).addTo(group);
        }
      }

      const hotelIcon = L.divIcon({
        className: "voya-pin-wrapper",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#586F5B;color:#FAF7F2;border:2.5px solid #FFFFFF;box-shadow:0 6px 18px rgba(28,25,23,0.28);font-size:15px;">🏨</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      L.marker(hCoord, { icon: hotelIcon, zIndexOffset: 450 })
        .bindTooltip(trip.hotel.name, { direction: "top", offset: [0, -16] })
        .addTo(group);
    }

    if (latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: "#C86D51",
        weight: 2.8,
        opacity: 0.8,
        dashArray: "7 8",
        lineCap: "round",
      }).addTo(group);
    }

    visibleStops.forEach(({ stop, dayNum, label }) => {
      const isSelected = selectedStop?.id === stop.id;
      const icon = L.divIcon({
        className: "voya-pin-wrapper",
        html: `<div class="voya-pin ${isSelected ? "active" : ""}">${label}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker(projectCoord(stop.lat, stop.lng), {
        icon,
        zIndexOffset: isSelected ? 500 : 100,
      }).addTo(group);

      marker.on("click", () => {
        onSelectStop(stop.id, dayNum);
      });
    });

    const fitPoints: [number, number][] = trip.hotel
      ? [...latLngs, projectCoord(trip.hotel.lat, trip.hotel.lng)]
      : latLngs;

    if (!selectedStopId) {
      if (fitPoints.length > 1) {
        map.fitBounds(L.latLngBounds(fitPoints), { padding: [56, 56], maxZoom: 14, animate: true });
      } else if (fitPoints.length === 1) {
        map.setView(fitPoints[0], 13, { animate: true });
      }
    }
  }, [visibleStops, selectedStop?.id, selectedStopId, onSelectStop, trip.hotel, showAllDays, projectCoord]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedStopId || !selectedStop) return;
    map.flyTo(projectCoord(selectedStop.lat, selectedStop.lng), Math.max(map.getZoom(), 13.5), {
      duration: 0.75,
    });
  }, [selectedStopId, selectedStop, projectCoord]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map || visibleStops.length === 0) return;
    const latLngs: [number, number][] = visibleStops.map(({ stop }) =>
      projectCoord(stop.lat, stop.lng)
    );
    if (latLngs.length > 1) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [56, 56], maxZoom: 14 });
    } else {
      map.flyTo(latLngs[0], 13, { duration: 0.6 });
    }
  };

  const cycleTileSource = () => {
    const order: ResolvedTileSource[] = ["esri", "amap", "osm"];
    const next = order[(order.indexOf(resolvedTileSource) + 1) % order.length];
    setTileMode(next);
  };

  const tileLabel =
    resolvedTileSource === "amap"
      ? lang === "zh"
        ? "高德"
        : "Amap"
      : resolvedTileSource === "esri"
      ? lang === "zh"
        ? "Esri全球"
        : "Esri"
      : "OSM";

  return (
    <div className="relative flex h-[480px] lg:h-[calc(100vh-120px)] w-full flex-col overflow-hidden rounded-[28px] border border-[#EAE3D8] bg-[#EFEAE2] shadow-[0_14px_40px_rgba(28,25,23,0.06)]">
      {/* Top floating map controls */}
      <div className="pointer-events-none absolute left-4 right-14 top-4 z-[400] flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#FAF7F2]/92 px-3.5 py-1.5 text-xs font-medium text-[#1C1917] shadow-sm backdrop-blur-md">
          <Compass className="h-3.5 w-3.5 text-[#C86D51]" />
          <span>
            {showAllDays ? `${trip.destination} · ${t.mapAllStops}` : t.mapDayRoute(activeDay)}
          </span>
          <span className="font-mono-num text-[11px] text-[#8C8378]">
            ({visibleStops.length})
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleTileSource}
            className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-[#FAF7F2]/92 px-2.5 py-1.5 text-[11px] font-medium text-[#57514A] shadow-sm backdrop-blur-md hover:bg-white transition cursor-pointer"
            title={
              lang === "zh"
                ? "切换地图底图（Esri 全球免 VPN / 高德国内 / OSM）"
                : lang === "de"
                ? "Kartenstil wechseln (Esri / Amap / OSM)"
                : "Switch map tiles (Esri / Amap / OSM)"
            }
          >
            <span>🗺️</span>
            <span>{tileLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAllDays((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur-md transition cursor-pointer ${
              showAllDays
                ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                : "border-white/70 bg-[#FAF7F2]/92 text-[#1C1917] hover:bg-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {showAllDays ? t.mapToggleDayOnly : t.mapToggleAll}
          </button>

          <button
            type="button"
            onClick={handleRecenter}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-[#FAF7F2]/92 text-[#1C1917] shadow-sm backdrop-blur-md hover:bg-white transition cursor-pointer"
            title={t.mapRecenter}
          >
            <Navigation className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Leaflet Canvas */}
      <div ref={containerRef} className="h-full w-full z-0" />

      {/* Bottom Floating Selected Stop Card with Realistic Landmark Thumbnail */}
      {selectedStop && (
        <div className="pointer-events-auto absolute bottom-4 left-4 right-4 z-[400] rounded-2xl border border-white/85 bg-[#FAF7F2]/95 p-3.5 shadow-[0_12px_32px_rgba(28,25,23,0.14)] backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#E8E1D6] border border-[#EAE3D8]">
              <LandmarkPhoto
                src={selectedStop.imageUrl}
                landmarkQuery={selectedStop.landmarkQuery}
                lang={lang}
                alt={selectedStop.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center rounded-full bg-[#C86D51] px-2 py-0.5 font-mono-num text-[10px] font-semibold text-white shrink-0">
                    {selectedStop.time}
                  </span>
                  <span className="truncate text-[11px] text-[#78716C] flex items-center gap-0.5">
                    <MapPin className="h-3 w-3 text-[#C86D51] shrink-0" />
                    {selectedStop.neighborhood}
                  </span>
                </div>

                <a
                  href={`https://maps.apple.com/?ll=${selectedStop.lat},${selectedStop.lng}&q=${encodeURIComponent(selectedStop.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2.5 py-1 text-[10px] font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition"
                >
                  {t.mapNavigate}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>

              <h4 className="mt-1 truncate text-sm font-semibold text-[#1C1917]">
                {selectedStop.title}
              </h4>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-[#6B645C]">
                📷 {selectedStop.photoTip}
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[#EAE3D8] pt-1.5 text-[10px] font-mono-num text-[#8C8378]">
            <span className="truncate">{selectedStop.address || trip.destination}</span>
            <span className="shrink-0 ml-2">
              {selectedStop.lat.toFixed(4)}° N, {selectedStop.lng.toFixed(4)}° E
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
