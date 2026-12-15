# 富詠運輸 TMS · 全系統 UI/UX 標準化重構 — 盤點清單

> 第一階段盤點產出。問題明細見 `PROBLEM_INVENTORY.md`（每頁色票/inline/hex/固定寬度用量）。

## 一、前端技術棧

- 主前端：`artifacts/logistics`（React 19 + Vite 7 + Tailwind CSS v4 + shadcn/ui + wouter 路由）
- 設計 token：CSS 變數（HSL），定義於 `src/index.css` 之 `:root` / `.dark`，由 Tailwind v4 `@theme inline` 對映為工具類
- 其他 artifacts：`api-server`（Express 後端，不在本次 UI 範圍）、`calculator`（Streamlit，獨立）、`mockup-sandbox`（元件沙盒）

## 二、系統規模

- 頁面檔（`src/pages/**/*.tsx`）：**163**
- 共用元件（`src/components/**/*.tsx`）：**76**（含 56 個 shadcn/ui 基礎元件）
- 共用 Layout：`AppLayout`（後台）、`DriverLayout`（司機手機端）、`CustomerLayout`（客戶）、`EnterpriseLayout`（企業）、`GlobalHeader`、Fleet/FranchiseFleet/Fusingao 各自 Portal 內嵌 layout

## 三、問題總覽（全專案掃描）

| 問題類型 | 數量 |
|---|---:|
| 原生 Tailwind 色票（bg/text/border-{color}-{n}，未走 token） | ~9,030 |
| 硬編碼 hex 顏色 | ~1,979 |
| inline `style={{}}` | ~1,251（68 檔） |
| 固定寬度 `w-[NNNpx]` | ~175 |
| 不一致的按鈕/輸入高度（9/10/11 等混用） | 全專案 |
| 圓角不一致（rounded-md/lg/xl/2xl 混用） | 全專案 |
| 金額欄未使用等寬數字/千分位/靠右 | 多數財務頁 |
| 各 portal 自帶配色（藍/橘/綠混用） | driver/enterprise/fleet |

### 各 portal 原生色票用量
| Portal | 用量 |
|---|---:|
| admin（後台） | 4,935 |
| fusingao（富鋼調度） | 1,600 |
| enterprise（企業端） | 650 |
| fleet（加盟車隊） | 437 |
| driver（司機端） | 341 |
| customer（客戶端） | 144 |
| login | 123 |
| register | 90 |

## 四、路由盤點（主要進入點）

- 公開：`/`(Landing)、`/login`(Portal)、`/login/{customer,driver,admin,fleet,franchise-fleet}`、`/track`、`/quick`、`/quote`、`/partner-quote`、`/invoice-print/:id`、`/register/{customer,enterprise,driver}`、`/driver-join`、`/fleet-join`
- 後台 Admin（`AppLayout`）：`/order-form`、`/orders`、`/orders/:id`、`/report`、`/fees`、`/admin`（內含 70+ 分頁 Tab）、`/dispatch`、`/finance`、`/fusingao`、`/fuel-cards`、`/cash-settlement`、`/four-layer-summary`、`/partners`、`/ar-ap`、`/financials`
- 司機（`DriverLayout`）：`/driver`、`/driver/grab`、`/driver/tasks`、`/driver/tasks/:id`、`/driver/income`
- 客戶（`CustomerLayout`）：`/customer`、`/customer/order`、`/customer/track`、`/customer/notifications`
- 企業（`EnterpriseLayout`）：`/enterprise` 及子頁（下單/匯入/追蹤/訂單/對帳/子帳號/通知/帳戶）
- 車隊：`/fleet`、`/franchise-fleet`、`/fleet/report/:id`

## 五、重構策略（集中化，最大槓桿）

1. **Token 層**（已完成）：將企業級配色、字級、間距、圓角、控制高度集中於 `index.css` + `src/styles/*`。所有使用 shadcn 元件（Button/Input/Select/Table/Card/Dialog/Badge/Sidebar…）的頁面**自動**套用新規範。
2. **共用元件層**（已完成）：Button/Input/Select 統一 34px、Table 表頭 38px、資料列 44px、圓角 6px。
3. **共用 Layout 層**：AppLayout/DriverLayout/CustomerLayout/EnterpriseLayout 統一內距、寬度、響應式與配色。
4. **高流量頁面**：逐頁套用 token 與共用工具類（色票→token、對齊、等寬數字、收合說明）。
5. **永久規範**：`.cursor/rules/fuyong-ui.mdc`（alwaysApply）+ Playwright 回歸測試。

> 說明：原生色票（~9,030）屬各頁歷史產物，無法於單次安全且經驗證地全部替換。採「Token/元件/Layout 基線標準化 100% 覆蓋 + 高流量頁逐頁轉換」策略，其餘頁面以基線繼承新配色，並由永久規範收斂後續開發。詳見完成報告。
