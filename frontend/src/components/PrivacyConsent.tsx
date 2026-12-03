"use client";

import { useState, useEffect, useId } from "react";
import Link from "next/link";
import { Cookie, Lock, BarChart3, type LucideIcon } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { OPEN_SETTINGS_EVENT, writeConsent } from "@/lib/consent";
import { useCookieConsent } from "@/hooks/useCookieConsent";

/** Small delay so the banner doesn't compete with the page loading. */
const BANNER_DELAY_MS = 1200;

/**
 * Cookie banner and settings. Mounted once in the root layout so it works on
 * every page; the footer's "Cookie settings" link reopens the settings.
 */
export function PrivacyConsent() {
  const { consent, ready } = useCookieConsent();
  const [delayPassed, setDelayPassed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // Optional cookies start off: consent has to be an active choice.
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDelayPassed(true), BANNER_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const open = () => {
      // Show what the visitor chose before, so they can change it.
      setAnalytics(consent?.analytics ?? false);
      setIsSettingsOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, [consent]);

  const save = (choices: { analytics: boolean }) => {
    writeConsent(choices);
    setIsSettingsOpen(false);
  };

  const acceptAll = () => save({ analytics: true });
  const rejectOptional = () => save({ analytics: false });
  const openSettings = () => {
    setAnalytics(consent?.analytics ?? false);
    setIsSettingsOpen(true);
  };

  const showBanner = ready && delayPassed && consent === null && !isSettingsOpen;

  return (
    <>
      {showBanner && (
        <section
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[90] p-3 sm:p-6 flex justify-center pointer-events-none animation-slide-up"
        >
          <div className="pointer-events-auto w-full max-w-3xl rounded-3xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-2xl bg-primary/10 text-brand">
                <Cookie size={20} aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-foreground">We value your privacy</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We use essential cookies to make this site work. With your permission, we&apos;d also like to use
                  cookies that help us understand how the site is used.{" "}
                  <Link href="/legal/cookies" className="font-semibold text-brand underline underline-offset-4 hover:no-underline">
                    Cookie policy
                  </Link>
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center gap-2 sm:gap-3">
              <Button
                variant="ghost"
                onClick={openSettings}
                className="h-11 px-4 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground sm:mr-auto"
              >
                Manage settings
              </Button>
              <Button variant="outline" onClick={rejectOptional} className="h-11 px-6 rounded-xl text-sm font-bold">
                Reject optional
              </Button>
              <Button onClick={acceptAll} className="h-11 px-6 rounded-xl text-sm font-bold">
                Accept all
              </Button>
            </div>
          </div>
        </section>
      )}

      <Dialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        title="Cookie settings"
        description="Choose which cookies we can use. You can change your mind at any time."
        icon={Cookie}
        maxWidth="xl"
        footer={
          <>
            <Link
              href="/legal/cookies"
              onClick={() => setIsSettingsOpen(false)}
              className="text-sm font-semibold text-muted-foreground hover:text-brand underline underline-offset-4 text-center sm:mr-auto"
            >
              Read the cookie policy
            </Link>
            <Button variant="outline" onClick={acceptAll} className="h-11 px-6 rounded-xl text-sm font-bold">
              Accept all
            </Button>
            <Button onClick={() => save({ analytics })} className="h-11 px-6 rounded-xl text-sm font-bold">
              Save my choices
            </Button>
          </>
        }
      >
        <ul className="space-y-3">
          <CookieOption
            icon={Lock}
            title="Essential"
            description="Needed for signing in, keeping you logged in and remembering this choice. These are always on."
            alwaysOn
          />
          <CookieOption
            icon={BarChart3}
            title="Analytics"
            description="Anonymous statistics that show us which pages are useful, so we can improve the site."
            checked={analytics}
            onChange={setAnalytics}
          />
        </ul>
      </Dialog>
    </>
  );
}

interface CookieOptionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  alwaysOn?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

function CookieOption({ icon: Icon, title, description, alwaysOn, checked = false, onChange }: CookieOptionProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <li className="flex items-start gap-4 rounded-2xl border border-border bg-muted/30 p-4">
      <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-card border border-border text-brand">
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-3">
          <h3 id={titleId} className="text-sm font-bold text-foreground">
            {title}
          </h3>
          {alwaysOn ? (
            <span className="shrink-0 text-xs font-semibold text-brand bg-primary/10 rounded-full px-2.5 py-1">
              Always on
            </span>
          ) : (
            <Switch
              checked={checked}
              onCheckedChange={onChange}
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
            />
          )}
        </div>
        <p id={descriptionId} className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </li>
  );
}
