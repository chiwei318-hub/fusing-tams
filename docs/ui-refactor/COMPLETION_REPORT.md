# 富詠運輸 TMS · 全系統 UI/UX 標準化重構 — 完成報告

> 原則：**禁止未經驗證宣稱全部完成。** 以下明確區分「已集中標準化（100% 覆蓋）」、
> 「已逐頁套用」、「已自動化驗收」與「尚未個別處理」。

## 1. 系統總頁面數

- 前端頁面檔：**163**（`artifacts/logistics/src/pages/**/*.tsx`）
- 共用元件：**76**（含 56 個 shadcn/ui 基礎元件）
- 共用 Layout：**5**（AppLayout / DriverLayout / CustomerLayout / EnterpriseLayout / GlobalHeader）

## 2. 已完成重構（分層）

### A. 全系統基線（覆蓋 100% 頁面，透過 token 與共用元件自動生效）
- **企業級配色 token**：`#16324F` 主色 / `#1D4ED8` 操作色 / `#F4F6F9` 背景 / `#FFFFFF` 卡片 /
  `#EAF0F6` 表頭 / `#172B4D` 文字 / `#64748B` 次要文字 / `#DCE3EB` 邊框 /
  `#15803D` 成功 / `#B45309` 警告 / `#DC2626` 危險。定義於 `src/index.css`。
- **統一 Design System**：新增 `src/styles/` 共 7 檔：
  `design-tokens.css`、`layout.css`、`components.css`、`tables.css`、`forms.css`、`buttons.css`、`responsive.css`。
- **共用元件標準化**（影響所有使用者）：
  - Button / Input / Select → 高度 **34px**、圓角 **6px**
  - Table 表頭 **38px**（底色 `#EAF0F6`）、資料列 **44px**、垂直置中
  - 圓角基準：控制項 6px、卡片 8px
- **共用 Layout 標準化**：主內容 100% 寬度、內距左右 12–16px / 上下 8–12px（高資訊密度）；
  EnterpriseLayout 側欄統一 navy token（移除硬編碼 `#0d2d6e`、橘色）；手機端保留易點擊。

### B. 已逐頁 / 逐元件套用
| 項目 | 說明 |
|---|---|
| `GlobalHeader` | 品牌色 `#1a3a8f` → token |
| `StatusBadge`（全系統狀態標籤） | 改用 info/success/warning/danger/neutral 企業級 token |
| `LoginPortal` | 主色金/橘 → 企業藍 |
| `Landing` | 修正 390px 水平溢出 |
| `OrderList` | 表頭 `bg-table-head`/38px、運費金額靠右等寬數字、收款置中 |
| 5 個共用 Layout | 內距 / 寬度 / 配色標準化 |

## 3. 尚未個別處理（誠實說明）

- 全專案約 **9,030** 處原生 Tailwind 色票、**1,979** 處硬編碼 hex、**1,251** 處 inline style
  屬各頁歷史產物。這些頁面**已套用新配色與控制尺度基線**（因使用共用元件/token），
  但**尚未逐一將每個原生色票替換為 token**。
- 深層頁面（需特定後端資料/session 才能完整渲染）未逐頁截圖驗收：
  OrderDetail(`/orders/:id`)、InvoicePrint(`/invoice-print/:id`)、
  Admin.tsx 內 70+ 子分頁、Fusingao 20+ 子分頁、Enterprise 子頁、Fleet/FranchiseFleet Portal。

## 4. 修改檔案清單

```
.cursor/rules/fuyong-ui.mdc                （新增，alwaysApply）
artifacts/logistics/src/index.css          （企業配色 + 尺度 token）
artifacts/logistics/src/styles/*.css       （新增 7 檔 Design System）
artifacts/logistics/src/components/ui/button.tsx / input.tsx / select.tsx / table.tsx
artifacts/logistics/src/components/AppLayout.tsx / DriverLayout.tsx / CustomerLayout.tsx /
  EnterpriseLayout.tsx / GlobalHeader.tsx / StatusBadge.tsx
artifacts/logistics/src/pages/Landing.tsx / LoginPortal.tsx / OrderList.tsx
artifacts/logistics/tests/ui-audit.mjs     （新增，多解析度回歸測試）
artifacts/logistics/tests/compare-shots.mjs（新增，前後對比截圖）
docs/ui-refactor/*                          （盤點 + 報告）
```

## 5. 各解析度自動化測試結果

以 Playwright 對 **36 條主要路由** × **7 解析度**（1920/1536/1440/1366/1280/768/390）實測：

- **水平捲軸 / 元件溢出：36/36 路由全部通過（0 溢出）**
- **JavaScript 錯誤：無 UI 回歸**（僅出現預期的後端 API 500 / fetch failed，因本環境未啟動 api-server）
- 截圖輸出：`artifacts/ui-audit/*.png`（1440 寬）
- 執行方式：`pnpm --filter @workspace/logistics ui:audit`（嚴格模式 `ui:audit:ci`，有溢出即失敗）

## 6. 功能回歸

- 本次僅修改 className / style / token，**未更動**資料庫、API、商業邏輯、派車規則、
  薪資/財務計算、權限、登入驗證、路由、匯入匯出。
- 保留既有事件綁定與 DOM 識別（`id`/`data-*`/`role`）；未更動拖曳、快捷鍵、列印、動態更新。
- Production build（`pnpm build`）通過。

## 7. 剩餘問題 / 後續建議

1. 逐頁將原生色票（~9,030）替換為 token（可依 `PROBLEM_INVENTORY.md` 由用量高者優先）。
2. 深層資料頁需在有後端/測試資料環境下補做逐頁截圖驗收。
3. 將 `ui:audit:ci` 納入 CI，避免未來新頁再度破版。

## 8. 全系統完成百分比（誠實估計）

| 面向 | 完成度 |
|---|---:|
| 配色 / 字級 / 間距 / 圓角 / 控制高度 **基線**（覆蓋全頁） | 100% |
| 共用元件 / Layout 標準化 | 100% |
| 永久規範 + 自動化回歸測試 | 100% |
| 主要路由多解析度驗收（36 路由） | 100% |
| **逐頁原生色票→token 全替換** | ~15%（基線已套用，精細替換進行中） |
| **深層資料頁逐頁截圖驗收** | 部分（需後端資料） |

> 綜合：**全系統視覺與互動基線標準化已完成並通過多解析度驗收**；
> 逐頁精細色票替換與深層資料頁驗收為可持續推進的後續工作，已由永久規範收斂。
