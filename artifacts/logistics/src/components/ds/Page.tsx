import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 富詠 TMS 共用設計系統 · 版面骨架（Page scaffolding）
 * ────────────────────────────────────────────────────────────
 * 統一所有頁面的外框、標題列與區段間距，確保內勤 / 司機 / 加盟
 * 三端的版面一致且響應式。頁面只需組合這些元件，不必各自重寫
 * padding、max-width 與標題排版。
 */

/** 頁面最外層容器：統一水平置中與最大寬度、區段間距。 */
export const Page = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    /** 內容最大寬度，預設 7xl（內勤寬版）；手機端一律滿版。 */
    width?: "md" | "lg" | "xl" | "2xl" | "4xl" | "5xl" | "7xl" | "full";
  }
>(({ className, width = "7xl", ...props }, ref) => {
  const widthClass =
    width === "full"
      ? "max-w-full"
      : {
          md: "max-w-md",
          lg: "max-w-lg",
          xl: "max-w-xl",
          "2xl": "max-w-2xl",
          "4xl": "max-w-4xl",
          "5xl": "max-w-5xl",
          "7xl": "max-w-7xl",
        }[width];
  return (
    <div
      ref={ref}
      className={cn("mx-auto w-full min-w-0 space-y-5 sm:space-y-6", widthClass, className)}
      {...props}
    />
  );
});
Page.displayName = "Page";

/**
 * 頁首標題列：標題、說明文字與右側操作區，手機端自動換行堆疊，
 * 桌機端左右對齊。
 */
export function PageHeader({
  title,
  description,
  icon,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

/** 區段容器：選用標題，統一區段之間的留白。 */
export function PageSection({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("space-y-3", className)}>
      {title || actions ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-base font-semibold text-foreground sm:text-lg">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-xs text-muted-foreground sm:text-sm">{description}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/**
 * 工具列：搜尋、篩選與批次操作的統一容器，手機端換行堆疊。
 */
export function PageToolbar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center",
        className,
      )}
    >
      {children}
    </div>
  );
}
