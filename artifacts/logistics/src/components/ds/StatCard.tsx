import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 富詠 TMS 共用設計系統 · 數據卡（KPI StatCard）
 * ────────────────────────────────────────────────────────────
 * 統一儀表板 / 報表頁常見的 KPI 卡片樣式與響應式排列，取代各頁
 * 自行拼湊的卡片。StatGrid 預設 手機 1 欄 → 平板 2 欄 → 桌機 4 欄。
 */

type Tone = "default" | "primary" | "accent" | "success" | "warning" | "destructive";

const toneClasses: Record<Tone, { icon: string; value: string }> = {
  default: { icon: "bg-muted text-muted-foreground", value: "text-foreground" },
  primary: { icon: "bg-primary/10 text-primary", value: "text-foreground" },
  accent: { icon: "bg-accent/15 text-accent", value: "text-foreground" },
  success: { icon: "bg-chart-3/15 text-chart-3", value: "text-foreground" },
  warning: { icon: "bg-accent/15 text-accent", value: "text-foreground" },
  destructive: { icon: "bg-destructive/10 text-destructive", value: "text-foreground" },
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const t = toneClasses[tone];
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border bg-card p-4 shadow-sm",
        className,
      )}
    >
      {icon ? (
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            t.icon,
          )}
        >
          {icon}
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        <p className={cn("mt-1 text-xl font-bold tracking-tight sm:text-2xl", t.value)}>
          {value}
        </p>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}

/** KPI 卡片的響應式格線容器。 */
export function StatGrid({
  children,
  columns = 4,
  className,
}: {
  children: React.ReactNode;
  /** 桌機最大欄數（手機恆為 1、平板 2）。 */
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const lg =
    columns === 2 ? "lg:grid-cols-2" : columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4", lg, className)}>
      {children}
    </div>
  );
}
