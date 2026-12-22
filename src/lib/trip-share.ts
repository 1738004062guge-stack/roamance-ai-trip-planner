import { TripPlan } from "@/types/trip";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function gzipCompress(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    await writer.write(bytes as unknown as BufferSource);
    await writer.close();
    const res = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(res);
  } catch {
    return null;
  }
}

async function gzipDecompress(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  try {
    const ds = new DecompressionStream("gzip");
    const writer = ds.writable.getWriter();
    await writer.write(bytes as unknown as BufferSource);
    await writer.close();
    const res = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(res);
  } catch {
    return null;
  }
}

/**
 * Encodes a complete TripPlan into a compact URL hash (`#trip=z:...`) so travelers can
 * share an interactive, editable itinerary link directly with friends — zero backend DB needed!
 */
export async function buildShareableTripUrl(trip: TripPlan): Promise<string> {
  const json = JSON.stringify(trip);
  const rawBytes = new TextEncoder().encode(json);
  const compressed = await gzipCompress(rawBytes);

  const encoded = compressed
    ? `z.${bytesToBase64Url(compressed)}`
    : `u.${bytesToBase64Url(rawBytes)}`;

  const origin =
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
  return `${origin}#trip=${encoded}`;
}

export async function decodeTripFromHash(hash: string): Promise<TripPlan | null> {
  if (!hash || !hash.includes("trip=")) return null;
  const match = hash.match(/trip=([zu])\.([A-Za-z0-9\-_]+)/);
  if (!match) return null;

  try {
    const mode = match[1];
    const payload = base64UrlToBytes(match[2]);
    let jsonBytes: Uint8Array | null = payload;
    if (mode === "z") {
      jsonBytes = await gzipDecompress(payload);
    }
    if (!jsonBytes) return null;
    const text = new TextDecoder().decode(jsonBytes);
    const parsed = JSON.parse(text) as TripPlan;
    if (!parsed || !parsed.destination || !Array.isArray(parsed.days)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function downloadTripJson(trip: TripPlan): void {
  const blob = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Roamance-${trip.destination}-${trip.daysCount}D.roamance.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
