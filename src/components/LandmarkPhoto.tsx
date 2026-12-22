"use client";

import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { Lang } from "@/types/trip";

interface LandmarkPhotoProps {
  src?: string;
  landmarkQuery?: string;
  lang?: Lang;
  alt: string;
  className?: string;
}

const clientPhotoCache = new Map<string, string | null>();

/**
 * Displays a verified real-world photograph of the exact landmark.
 * Priority:
 * 1. If `src` is already an external verified photo URL (e.g. Wikimedia Commons from server), display it immediately.
 * 2. If `landmarkQuery` is set (meaning the landmark needs its own specific real photo), resolve it via
 *    `/api/landmark-photo?q=...&lang=...` without flashing another landmark's local image.
 * 3. If no `landmarkQuery` is set, `src` is that landmark's exact dedicated local photo — display it directly.
 */
export function LandmarkPhoto({
  src = "",
  landmarkQuery,
  lang = "en",
  alt,
  className = "",
}: LandmarkPhotoProps) {
  const isDirectExternal = src.startsWith("http");
  const shouldFetchReal = Boolean(landmarkQuery && !isDirectExternal);

  const cacheKey = landmarkQuery ? `v2:${lang}:${landmarkQuery}` : "";
  const initialCached = shouldFetchReal && cacheKey ? clientPhotoCache.get(cacheKey) : undefined;

  const [resolvedSrc, setResolvedSrc] = useState<string | null>(() => {
    if (isDirectExternal) return src;
    if (!shouldFetchReal) return src || null;
    if (initialCached !== undefined) return initialCached || src || null;
    return null; // loading shimmer while fetching authentic landmark photo
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);

    if (isDirectExternal) {
      setResolvedSrc(src);
      return;
    }

    if (!shouldFetchReal || !landmarkQuery) {
      setResolvedSrc(src || null);
      return;
    }

    const cached = clientPhotoCache.get(cacheKey);
    if (cached !== undefined) {
      setResolvedSrc(cached || src || null);
      return;
    }

    setResolvedSrc(null);
    let cancelled = false;

    fetch(
      `/api/landmark-photo?q=${encodeURIComponent(landmarkQuery)}&lang=${encodeURIComponent(lang)}&v=2`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { url?: string | null } | null) => {
        const fetchedUrl = data?.url || null;
        clientPhotoCache.set(cacheKey, fetchedUrl);
        if (!cancelled) {
          setResolvedSrc(fetchedUrl || src || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedSrc(src || null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, landmarkQuery, lang, isDirectExternal, shouldFetchReal, cacheKey]);

  // Loading shimmer (never flash a wrong landmark image)
  if (resolvedSrc === null && !failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#EFEAE2] animate-pulse ${className}`}
        aria-label={alt}
      >
        <MapPin className="h-5 w-5 text-[#C2B8AB]" />
      </div>
    );
  }

  // Graceful editorial fallback if photo genuinely unavailable
  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE2] to-[#E4DDD2] p-3 text-center text-[#78716C] ${className}`}
      >
        <MapPin className="h-4 w-4 text-[#C86D51] mb-1" />
        <span className="line-clamp-2 text-[11px] font-medium leading-tight">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src && resolvedSrc !== src && !src.startsWith("http")) {
          setResolvedSrc(src);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}
