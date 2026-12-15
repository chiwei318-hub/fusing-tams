import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * 富詠 TMS 共用設計系統 · 響應式資料表（DataTable）
 * ────────────────────────────────────────────────────────────
 * 以欄位設定（columns）驅動的統一表格：
 *   - 平板 / 桌機：標準表格，表頭可選 sticky，橫向可捲動不溢出版面
 *   - 手機：自動改為「堆疊卡片」，每列變成一張卡片、欄名在左值在右
 * 讓內勤大表在手機端也能閱讀，達成統一元件 + 響應式設計。
 */

export type DataTableColumn<T> = {
  /** 欄位唯一鍵 */
  key: string;
  /** 表頭標題 */
  header: React.ReactNode;
  /** 儲存格內容 */
  cell: (row: T, index: number) => React.ReactNode;
  /** 對齊 */
  align?: "left" | "center" | "right";
  /** 套用在 th/td 的額外 class（例如欄寬、whitespace-nowrap） */
  className?: string;
  /** 手機堆疊卡片時是否隱藏此欄（例如操作欄另外處理） */
  hideOnMobile?: boolean;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = "尚無資料",
  loading = false,
  stickyHeader = true,
  onRowClick,
  className,
  maxHeightClass,
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  empty?: React.ReactNode;
  loading?: boolean;
  stickyHeader?: boolean;
  onRowClick?: (row: T) => void;
  className?: string;
  /** 限制高度並讓表身內捲（搭配 stickyHeader）。 */
  maxHeightClass?: string;
}) {
  const alignClass = (a?: "left" | "center" | "right") =>
    a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left";

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border bg-card py-12 text-sm text-muted-foreground">
        載入中…
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="flex items-center justify-center rounded-xl border bg-card py-12 text-sm text-muted-foreground">
        {empty}
      </div>
    );
  }

  return (
    <>
      {/* 平板 / 桌機：標準表格 */}
      <div
        className={cn(
          "hidden overflow-auto rounded-xl border bg-card sm:block",
          maxHeightClass,
          className,
        )}
      >
        <Table>
          <TableHeader
            className={cn(
              stickyHeader && "sticky top-0 z-10 bg-muted/95 backdrop-blur",
            )}
          >
            <TableRow>
              {columns.map((c) => (
                <TableHead
                  key={c.key}
                  className={cn(alignClass(c.align), "whitespace-nowrap", c.className)}
                >
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow
                key={rowKey(row, i)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(onRowClick && "cursor-pointer")}
              >
                {columns.map((c) => (
                  <TableCell key={c.key} className={cn(alignClass(c.align), c.className)}>
                    {c.cell(row, i)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 手機：堆疊卡片 */}
      <div className={cn("space-y-3 sm:hidden", className)}>
        {rows.map((row, i) => (
          <div
            key={rowKey(row, i)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn(
              "rounded-xl border bg-card p-3 shadow-sm",
              onRowClick && "cursor-pointer active-elevate",
            )}
          >
            <dl className="divide-y divide-border">
              {columns
                .filter((c) => !c.hideOnMobile)
                .map((c) => (
                  <div
                    key={c.key}
                    className="flex items-start justify-between gap-3 py-1.5 first:pt-0 last:pb-0"
                  >
                    <dt className="shrink-0 text-xs font-medium text-muted-foreground">
                      {c.header}
                    </dt>
                    <dd className="min-w-0 text-right text-sm text-foreground">
                      {c.cell(row, i)}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
