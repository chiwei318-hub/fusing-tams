/**
 * format.ts — 統一的金額 / 數字 / 百分比格式化工具
 *
 * 目標：全站金額一致使用千分位、靠右對齊、等寬數字（tabular-nums），
 * 讓財務報表、薪資結算、加盟車主等頁面的收支與損益清晰易讀。
 */

const twNumber = new Intl.NumberFormat("zh-TW");

/** 整數千分位（四捨五入），例：12345.6 → "12,346" */
export function fmtInt(n: number | string | null | undefined): string {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return twNumber.format(Math.round(v));
}

/** 帶 NT$ 前綴的金額，千分位。空值顯示 dash。 */
export function fmtMoney(
  n: number | string | null | undefined,
  opts: { dash?: boolean } = {},
): string {
  if ((n === null || n === undefined || n === "") && opts.dash) return "—";
  const v = Number(n);
  if (!Number.isFinite(v)) return opts.dash ? "—" : "NT$0";
  return `NT$${twNumber.format(Math.round(v))}`;
}

/** 百分比，預設一位小數，例：12.345 → "12.3%" */
export function fmtPct(n: number | string | null | undefined, digits = 1): string {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0%";
  return `${v.toFixed(digits)}%`;
}

/** 以「萬」為單位（客戶卡片等概覽用），例：1234567 → "123.5萬" */
export function fmtWan(n: number | string | null | undefined, digits = 1): string {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return `${(v / 10000).toFixed(digits)}萬`;
}

/**
 * 共用 className：金額 / 數字儲存格靠右 + 等寬數字。
 * 用於 <td>、<th> 或任何需要數字對齊的容器。
 */
export const numCell = "text-right tabular-nums whitespace-nowrap";
