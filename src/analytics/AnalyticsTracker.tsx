import { useEffect, useRef } from "react";
import type { Locale } from "../types/locale";
import { trackPortfolioEvent } from "./client";

export function AnalyticsTracker({ enabled, locale }: { enabled: boolean; locale: Locale }) {
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      lastPage.current = null;
      return;
    }
    const path = `${window.location.pathname}${window.location.search}`;
    const pageKey = `${path}|${locale}`;
    if (lastPage.current !== pageKey) {
      lastPage.current = pageKey;
      trackPortfolioEvent({ type: "page_view", path: window.location.pathname }, locale);
    }
    let frame = 0;
    let highestScrollBucket = 0;
    const root = document.documentElement;
    const onClick = (event: MouseEvent) => {
      const rawTarget = event.target;
      const element = rawTarget instanceof Element ? rawTarget : rawTarget instanceof Node ? rawTarget.parentElement : null;
      if (!element || element.closest("input, textarea, select, option, form, [contenteditable='true'], [data-analytics-ignore]")) return;
      const targetElement = element.closest("a, button, summary, label");
      const tag = targetElement?.tagName.toLowerCase();
      const target = tag === "a" || tag === "button" || tag === "summary" || tag === "label" ? tag : "other";
      const width = Math.max(root.scrollWidth, window.innerWidth, 1);
      const height = Math.max(root.scrollHeight, window.innerHeight, 1);
      trackPortfolioEvent({ type: "click", path: window.location.pathname, x: Math.max(0, Math.min(1, event.pageX / width)), y: Math.max(0, Math.min(1, event.pageY / height)), target }, locale);
    };
    const reportScroll = () => {
      frame = 0;
      const height = Math.max(root.scrollHeight, document.body.scrollHeight, window.innerHeight, 1);
      const progress = Math.max(0, Math.min(100, Math.floor(((window.scrollY + window.innerHeight) / height) * 10) * 10));
      for (let bucket = highestScrollBucket + 10; bucket <= progress; bucket += 10) {
        if (bucket <= 100) {
          trackPortfolioEvent({ type: "scroll", path: window.location.pathname, percent: bucket }, locale);
          highestScrollBucket = bucket;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(reportScroll);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled, locale]);

  return null;
}
