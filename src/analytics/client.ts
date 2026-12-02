import type { Locale } from "../types/locale";

const SESSION_KEY = "portfolio-analytics-session-v1";
const API_ORIGIN = (import.meta.env.VITE_ANALYTICS_API_ORIGIN as string | undefined)?.trim() || "https://tiagocosmai-articles.vercel.app";
const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let memorySessionId: string | null = null;

export type PortfolioAnalyticsEvent =
  | { type: "page_view"; path: string }
  | { type: "resume_pdf_download"; path: string }
  | { type: "click"; path: string; x: number; y: number; target: "a" | "button" | "summary" | "label" | "other" }
  | { type: "scroll"; path: string; percent: number }
  | { type: "location_shared"; path: string; latitude: number; longitude: number };

function createSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16));
  hex[12] = "4";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8).join("")}-${hex.slice(8, 12).join("")}-${hex.slice(12, 16).join("")}-${hex.slice(16, 20).join("")}-${hex.slice(20).join("")}`;
}

export function getAnalyticsSessionId(): string {
  if (memorySessionId) return memorySessionId;
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved && SESSION_ID.test(saved)) {
      memorySessionId = saved;
      return saved;
    }
  } catch {
    // Use the module-scoped ID when sessionStorage is blocked.
  }
  memorySessionId = createSessionId();
  try { sessionStorage.setItem(SESSION_KEY, memorySessionId); } catch { /* Keep the in-memory session. */ }
  return memorySessionId;
}

export function trackPortfolioEvent(event: PortfolioAnalyticsEvent, locale: Locale) {
  const payload = { ...event, source: "portfolio", sessionId: getAnalyticsSessionId(), locale };
  void fetch(`${API_ORIGIN.replace(/\/$/, "")}/api/analytics/events`, {
    method: "POST",
    mode: "cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ events: [payload] }),
    keepalive: true,
  }).catch(() => {
    // Analytics is best effort and must not interrupt site navigation.
  });
}
