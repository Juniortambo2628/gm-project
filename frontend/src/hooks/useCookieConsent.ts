"use client";
import { useMemo, useSyncExternalStore } from "react";
import { CONSENT_CHANGED_EVENT, CONSENT_STORAGE_KEY, parseConsent, readConsentRaw, type ConsentState } from "@/lib/consent";

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CONSENT_STORAGE_KEY) onChange();
  };
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * The visitor's current consent, or null if they haven't chosen yet.
 * `ready` is false during server rendering, before storage can be read.
 */
export function useCookieConsent(): { consent: ConsentState | null; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, readConsentRaw, () => undefined);
  const consent = useMemo(() => (raw === undefined ? null : parseConsent(raw)), [raw]);
  return { consent, ready: raw !== undefined };
}
