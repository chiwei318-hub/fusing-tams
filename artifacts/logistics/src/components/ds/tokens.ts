/**
 * 富詠 TMS 共用設計系統 · 設計語彙（Design Tokens）
 * ────────────────────────────────────────────────────────────
 * 這裡是「統一配色」的單一事實來源說明。實際的色票值定義在
 * `src/index.css` 的 CSS 變數（:root / .dark），本檔案把那些
 * 語意化 token 以 TypeScript 常數列出，供：
 *   1. 設計系統展示頁（/design-system）自動產生色票與範例
 *   2. 未來新增功能時，以程式方式引用統一的語彙，而非硬寫色碼
 *
 * 原則：任何頁面都不應再出現硬寫的 `#0d2d6e`、`bg-slate-50`、
 * `bg-gray-50`、`text-[#1a3a8f]` 等色碼，一律改用下列語意 token。
 */

export type ColorToken = {
  /** Tailwind / 語意名稱，例如 `primary` 對應 `bg-primary`、`text-primary` */
  name: string;
  /** 對應的 CSS 變數 */
  cssVar: string;
  /** 中文說明與建議用途 */
  usage: string;
  /** 展示頁用來預覽的 Tailwind 背景 class */
  swatchClass: string;
  /** 是否為深色底，供展示頁決定文字顏色 */
  dark?: boolean;
};

/** 品牌主色票（高端商務藍金） */
export const brandColors: ColorToken[] = [
  {
    name: "primary",
    cssVar: "--primary",
    usage: "主要操作、重點按鈕、連結、焦點色（皇家藍）",
    swatchClass: "bg-primary text-primary-foreground",
    dark: true,
  },
  {
    name: "accent",
    cssVar: "--accent",
    usage: "強調、優先標記、重點數據（琥珀金）",
    swatchClass: "bg-accent text-accent-foreground",
    dark: true,
  },
  {
    name: "sidebar",
    cssVar: "--sidebar",
    usage: "所有側邊欄 / 導覽骨架底色（深邃海軍藍）",
    swatchClass: "bg-sidebar text-sidebar-foreground",
    dark: true,
  },
  {
    name: "secondary",
    cssVar: "--secondary",
    usage: "次要按鈕、標籤底色（淡藍灰）",
    swatchClass: "bg-secondary text-secondary-foreground",
  },
  {
    name: "muted",
    cssVar: "--muted",
    usage: "輔助底色、停用狀態、表頭底（柔和灰）",
    swatchClass: "bg-muted text-muted-foreground",
  },
  {
    name: "destructive",
    cssVar: "--destructive",
    usage: "刪除、錯誤、警示（紅）",
    swatchClass: "bg-destructive text-destructive-foreground",
    dark: true,
  },
];

/** 表面與邊框 */
export const surfaceColors: ColorToken[] = [
  {
    name: "background",
    cssVar: "--background",
    usage: "頁面最底層背景",
    swatchClass: "bg-background text-foreground",
  },
  {
    name: "card",
    cssVar: "--card",
    usage: "卡片 / 內容容器底色",
    swatchClass: "bg-card text-card-foreground",
  },
  {
    name: "border",
    cssVar: "--border",
    usage: "分隔線、輸入框與卡片邊框",
    swatchClass: "bg-border text-foreground",
  },
];

/** 圖表色票（統一報表 / 儀表板用色） */
export const chartColors: ColorToken[] = [
  { name: "chart-1", cssVar: "--chart-1", usage: "圖表系列 1（藍）", swatchClass: "bg-chart-1", dark: true },
  { name: "chart-2", cssVar: "--chart-2", usage: "圖表系列 2（金）", swatchClass: "bg-chart-2", dark: true },
  { name: "chart-3", cssVar: "--chart-3", usage: "圖表系列 3（綠）", swatchClass: "bg-chart-3", dark: true },
  { name: "chart-4", cssVar: "--chart-4", usage: "圖表系列 4（紫）", swatchClass: "bg-chart-4", dark: true },
  { name: "chart-5", cssVar: "--chart-5", usage: "圖表系列 5（紅）", swatchClass: "bg-chart-5", dark: true },
];

/**
 * 響應式斷點（與 Tailwind 預設一致，列出供文件與驗收腳本共用）。
 * 自動化排版驗收會以這三個代表寬度檢查版面不溢出。
 */
export const breakpoints = {
  /** 手機（司機手機端主要目標） */
  mobile: 375,
  /** 平板 / 小筆電 */
  tablet: 768,
  /** 桌機（內勤管理端主要目標） */
  desktop: 1440,
} as const;

export type BreakpointName = keyof typeof breakpoints;

/** 圓角與間距的語意尺度（對應 Tailwind radius / spacing scale） */
export const radiusScale = ["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl"] as const;

/** 字級語意尺度（供標題 / 內文統一） */
export const typographyScale = [
  { name: "頁標題", className: "text-xl sm:text-2xl font-bold tracking-tight" },
  { name: "區段標題", className: "text-base sm:text-lg font-semibold" },
  { name: "內文", className: "text-sm" },
  { name: "輔助說明", className: "text-xs text-muted-foreground" },
] as const;
