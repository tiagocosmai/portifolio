import { useState } from "react";
import { useLocale } from "../context/LocaleContext";
import { trackPortfolioEvent } from "./client";

export function LocationShareControl() {
  const { locale, t } = useLocale();
  const [message, setMessage] = useState<string | null>(null);
  function shareLocation() {
    if (!navigator.geolocation) {
      setMessage(t("analytics_location_error"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const latitude = Math.round(coords.latitude * 10) / 10;
        const longitude = Math.round(coords.longitude * 10) / 10;
        trackPortfolioEvent({ type: "location_shared", path: window.location.pathname, latitude, longitude }, locale);
        setMessage(t("analytics_location_shared"));
      },
      () => setMessage(t("analytics_location_error")),
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 10_000 },
    );
  }
  return (
    <div className="mt-5 text-center text-xs opacity-75">
      <button type="button" onClick={shareLocation} className="underline underline-offset-2">{t("analytics_share_location")}</button>
      {message ? <span role="status" className="ml-3">{message}</span> : null}
    </div>
  );
}
