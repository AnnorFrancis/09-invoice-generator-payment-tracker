import React from "react";
import { cn, getStatusBadgeConfig } from "@/lib/utils";
import { InvoiceStatus } from "@/types/invoice";

interface BadgeProps {
  variant?: InvoiceStatus | "low" | "medium" | "high" | "cleared" | "processing" | "refunded" | "failed" | "default";
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Badge({ variant = "default", label, size = "sm", className }: BadgeProps) {
  let badgeStyles = "bg-slate-500/10 border-slate-500/20 text-slate-300";
  let dotStyles = "bg-slate-400";
  let text = label;

  if (["paid", "pending", "overdue", "partial", "draft"].includes(variant)) {
    const config = getStatusBadgeConfig(variant as InvoiceStatus);
    badgeStyles = config.bg;
    dotStyles = config.dotBg;
    text = text || config.label;
  } else if (variant === "low" || variant === "cleared") {
    badgeStyles = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
    dotStyles = "bg-emerald-400";
    text = text || (variant === "low" ? "Low Risk" : "Cleared");
  } else if (variant === "medium" || variant === "processing") {
    badgeStyles = "bg-amber-500/10 border-amber-500/30 text-amber-400";
    dotStyles = "bg-amber-400";
    text = text || (variant === "medium" ? "Medium Risk" : "Processing");
  } else if (variant === "high" || variant === "failed") {
    badgeStyles = "bg-rose-500/10 border-rose-500/30 text-rose-400";
    dotStyles = "bg-rose-400";
    text = text || (variant === "high" ? "High Risk" : "Failed");
  } else if (variant === "refunded") {
    badgeStyles = "bg-purple-500/10 border-purple-500/30 text-purple-400";
    dotStyles = "bg-purple-400";
    text = text || "Refunded";
  }

  const sizeStyles =
    size === "sm"
      ? "px-2.5 py-0.5 text-[11px]"
      : size === "md"
      ? "px-3 py-1 text-xs"
      : "px-3.5 py-1.5 text-sm";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-semibold rounded-full border shadow-sm backdrop-blur-md transition-colors",
        badgeStyles,
        sizeStyles,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full animate-pulse", dotStyles)} />
      {text}
    </span>
  );
}
