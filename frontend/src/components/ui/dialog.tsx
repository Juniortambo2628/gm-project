"use client";
import * as React from "react";
import { createPortal } from "react-dom";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type DialogTone = "default" | "brand" | "destructive";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  title?: string;
  description?: React.ReactNode;
  /** Optional icon shown beside the title. */
  icon?: LucideIcon;
  /** Colours the icon: brand for neutral prompts, destructive for deletions. */
  tone?: DialogTone;
  /** Action bar pinned to the bottom of the dialog (buttons, links). */
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
  /** Extra classes for the scrollable body. */
  bodyClassName?: string;
}

const maxWidthMap = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
  "5xl": "sm:max-w-5xl",
};

const toneMap: Record<DialogTone, string> = {
  default: "bg-muted text-foreground",
  brand: "bg-primary/10 text-brand",
  destructive: "bg-destructive/10 text-destructive",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Dialog({
  isOpen,
  onClose,
  children,
  title,
  description,
  icon: Icon,
  tone = "brand",
  footer,
  maxWidth = "xl",
  bodyClassName,
}: DialogProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  const titleId = React.useId();
  const descriptionId = React.useId();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog so keyboard and screen-reader users land in it.
    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel || panel.contains(document.activeElement)) return;
      const first = panel.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
      first.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      // Keep Tab cycling inside the dialog.
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const hasBody = React.Children.toArray(children).length > 0;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm animation-fade-in"
        onClick={onClose}
      />

      {/* Panel: a bottom sheet on phones, a centred card from sm up */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "relative flex w-full flex-col bg-card text-card-foreground border border-border shadow-2xl outline-none",
          "max-h-[92dvh] rounded-t-3xl sm:max-h-[85vh] sm:rounded-3xl animation-slide-up",
          maxWidthMap[maxWidth]
        )}
      >
        {/* Grab handle hint on phones */}
        <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-border sm:hidden" />

        {title || description ? (
          <div className={cn("flex items-start gap-4 px-6 pt-5 sm:pt-6 pb-4", hasBody && "border-b border-border")}>
            {Icon && (
              <div className={cn("shrink-0 flex items-center justify-center w-11 h-11 rounded-2xl", toneMap[tone])}>
                <Icon size={20} aria-hidden="true" />
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-1 pt-0.5">
              {title && (
                <h2 id={titleId} className="text-lg font-bold leading-snug text-foreground">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="text-sm text-muted-foreground leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            <CloseButton onClose={onClose} />
          </div>
        ) : (
          <div className="absolute top-3 right-3 z-10">
            <CloseButton onClose={onClose} />
          </div>
        )}

        {hasBody && (
          <div className={cn("flex-1 overflow-y-auto custom-scrollbar px-6 py-5", bodyClassName)}>
            {children}
          </div>
        )}

        {footer && (
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 px-6 py-4 border-t border-border bg-muted/40 rounded-b-none sm:rounded-b-3xl">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="shrink-0 -mr-2 -mt-1 inline-flex items-center justify-center w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <X size={18} />
    </button>
  );
}

export function DialogHeader({ title, description, onClose }: { title: string; description?: string; onClose: () => void }) {
  return (
    <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-border">
      <div className="flex-1 space-y-1">
        <h2 className="text-lg font-bold leading-snug text-foreground">{title}</h2>
        {description && <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      <CloseButton onClose={onClose} />
    </div>
  );
}
