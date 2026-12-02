import React from "react";
import { cn, formatCurrency } from "@/lib/utils";

interface PriceTagProps {
  /** The price actually charged. */
  amount: number | string;
  /** Optional regular price, shown struck through when higher than `amount`. */
  compareAt?: number | string | null;
  currency?: string;
  /** Short label shown with a discounted price. */
  offerLabel?: string;
  /** Text after the price, e.g. "/ hr". */
  suffix?: React.ReactNode;
  align?: "left" | "right";
  className?: string;
  priceClassName?: string;
}

/** Whether a regular price should be shown struck through next to `amount`. */
export function hasDiscount(amount: number | string, compareAt?: number | string | null): boolean {
  if (compareAt === null || compareAt === undefined || compareAt === "") return false;
  const regular = Number(compareAt);
  return Number.isFinite(regular) && regular > Number(amount);
}

export function PriceTag({
  amount,
  compareAt,
  currency,
  offerLabel = "Special offer",
  suffix,
  align = "left",
  className,
  priceClassName = "text-2xl",
}: PriceTagProps) {
  const discounted = hasDiscount(amount, compareAt);

  return (
    <div
      className={cn(
        "flex flex-col gap-1",
        align === "right" ? "items-end text-right" : "items-start text-left",
        className
      )}
    >
      {discounted && (
        <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
          {offerLabel}
        </span>
      )}
      <p className="flex items-baseline gap-2 flex-wrap">
        {discounted && (
          <del className="text-base font-semibold text-muted-foreground/70 decoration-2">
            <span className="sr-only">Regular price </span>
            {formatCurrency(Number(compareAt), currency)}
          </del>
        )}
        <span className={cn("font-bold text-primary", priceClassName)}>
          {discounted && <span className="sr-only">Offer price </span>}
          {formatCurrency(Number(amount), currency)}
        </span>
        {suffix}
      </p>
    </div>
  );
}
