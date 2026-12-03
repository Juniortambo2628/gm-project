"use client";
import type { ReactNode } from "react";
import type { ConsentCategory } from "@/lib/consent";
import { useCookieConsent } from "@/hooks/useCookieConsent";

/**
 * Renders its children (e.g. an analytics <Script>) only once the visitor has
 * agreed to that category, and removes them again if consent is withdrawn.
 */
export function ConsentGate({ category, children }: { category: ConsentCategory; children: ReactNode }) {
  const { consent } = useCookieConsent();
  return consent?.[category] ? <>{children}</> : null;
}
