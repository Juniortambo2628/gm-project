/**
 * Cookie consent: the single source of truth for what a visitor agreed to.
 *
 * Essential storage (sign-in token, this choice itself) needs no consent.
 * Anything optional, such as analytics, must check `hasConsent()` or be
 * wrapped in <ConsentGate> so it only loads after the visitor agrees.
 */

export type ConsentCategory = "analytics";

export interface ConsentState {
  version: typeof CONSENT_VERSION;
  analytics: boolean;
  /** ISO timestamp of the choice, kept as a record of consent. */
  decidedAt: string;
}

/** Key kept from the original banner. */
export const CONSENT_STORAGE_KEY = "cm_privacy_consent";
/**
 * Bump when the categories or their meaning change, so visitors are asked
 * again. Version 1 (unversioned) had analytics pre-ticked, which is not
 * valid consent, so those choices are discarded.
 */
export const CONSENT_VERSION = 2;
export const CONSENT_CHANGED_EVENT = "gm:consent-changed";
export const OPEN_SETTINGS_EVENT = "gm:open-cookie-settings";

export function parseConsent(raw: string | null): ConsentState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (value && value.version === CONSENT_VERSION && typeof value.analytics === "boolean") {
      return { version: CONSENT_VERSION, analytics: value.analytics, decidedAt: String(value.decidedAt ?? "") };
    }
  } catch {
    // Older formats ("rejected", unversioned JSON) fall through.
  }
  return null;
}

export function readConsentRaw(): string | null {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function readConsent(): ConsentState | null {
  return parseConsent(readConsentRaw());
}

export function writeConsent(choices: { analytics: boolean }): ConsentState {
  const state: ConsentState = {
    version: CONSENT_VERSION,
    analytics: choices.analytics,
    decidedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: the choice applies for this page view only.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: state }));
  return state;
}

export function hasConsent(category: ConsentCategory): boolean {
  return readConsent()?.[category] === true;
}

/** Opens the cookie settings dialog from anywhere (e.g. a footer link). */
export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
