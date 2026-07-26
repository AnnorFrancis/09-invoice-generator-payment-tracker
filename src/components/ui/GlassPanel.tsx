import React from "react";
import { cn } from "@/lib/utils";

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export function GlassPanel({
  children,
  className,
  hoverEffect = false,
  ...props
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur-xl p-5 shadow-xl transition-all duration-300",
        hoverEffect && "hover:border-slate-700 hover:shadow-2xl hover:shadow-violet-500/5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
