"use client";
import type { ReactNode } from "react";
import { openCookieSettings } from "@/lib/consent";
import { cn } from "@/lib/utils";

export function CookieSettingsButton({ className, children = "Cookie settings" }: { className?: string; children?: ReactNode }) {
  return (
    <button type="button" onClick={openCookieSettings} className={cn("cursor-pointer", className)}>
      {children}
    </button>
  );
}
