#!/usr/bin/env node
/**
 * 富詠 TMS 共用設計系統 · 自動化排版驗收（Layout Acceptance）
 * ────────────────────────────────────────────────────────────
 * 以三個代表寬度（手機 375 / 平板 768 / 桌機 1440）載入各頁面，
 * 檢查版面是否有水平溢出、是否有元素超出視窗寬度，並擷取截圖。
 * 任一頁面在任一寬度溢出，視為驗收失敗（exit code 1）。
 *
 * 用法：
 *   # 針對已在執行的站台
 *   BASE_URL=http://localhost:5173 node scripts/layout-audit.mjs
 *   # 或讓腳本自行 build + preview（需先 pnpm --filter @workspace/logistics build）
 *   node scripts/layout-audit.mjs --self-serve
 *
 * 需要 Playwright（為保持 workspace lockfile 乾淨，未列入相依）：
 *   npm i -g playwright   # 或 pnpm add -gw playwright
 *   npx playwright install chromium
 */

import { spawn } from "node:child_process";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, "..");
const outDir = path.join(appDir, "layout-audit");

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

/** 僅列出不需後端登入即可渲染的公開頁面，讓驗收可獨立執行。 */
const ROUTES = [
  { path: "/design-system", name: "design-system" },
  { path: "/", name: "landing" },
  { path: "/login", name: "login-portal" },
  { path: "/login/customer", name: "login-customer" },
  { path: "/login/driver", name: "login-driver" },
  { path: "/login/admin", name: "login-admin" },
];

/** 容許 1px 的捲軸 / 四捨五入誤差。 */
const OVERFLOW_TOLERANCE = 2;

const args = process.argv.slice(2);
const selfServe = args.includes("--self-serve");
const port = Number(process.env.PORT ?? 4173);
let baseUrl = process.env.BASE_URL ?? `http://localhost:${port}`;

async function loadChromium() {
  try {
    const { chromium } = await import("playwright");
    return chromium;
  } catch {
    try {
      const { chromium } = await import("playwright-core");
      return chromium;
    } catch {
      console.error(
        "[layout-audit] 找不到 Playwright（刻意不列入 workspace 相依以保持 lockfile 乾淨）。請先安裝：\n" +
          "  npm i -g playwright   # 或 pnpm add -gw playwright\n" +
          "  npx playwright install chromium",
      );
      process.exit(2);
    }
  }
}

async function startPreview() {
  console.log(`[layout-audit] 啟動 vite preview（port ${port}）…`);
  const child = spawn(
    "pnpm",
    ["exec", "vite", "preview", "--config", "vite.config.ts", "--port", String(port), "--host", "127.0.0.1"],
    { cwd: appDir, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, PORT: String(port) } },
  );
  child.stdout.on("data", (d) => process.env.AUDIT_DEBUG && process.stdout.write(`[preview] ${d}`));
  child.stderr.on("data", (d) => process.env.AUDIT_DEBUG && process.stderr.write(`[preview] ${d}`));
  // 等待 preview 就緒
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(baseUrl);
      if (res.ok || res.status === 200) return child;
    } catch {
      /* not ready */
    }
    await sleep(500);
  }
  child.kill();
  throw new Error("vite preview 未能在 30 秒內就緒");
}

async function run() {
  const chromium = await loadChromium();

  let previewChild = null;
  if (selfServe) previewChild = await startPreview();

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const browser = await chromium.launch();
  const results = [];
  let failures = 0;

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    for (const route of ROUTES) {
      const page = await context.newPage();
      const url = baseUrl.replace(/\/$/, "") + route.path;
      const consoleErrors = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      let metrics = null;
      let error = null;
      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 20000 });
        await sleep(400); // 讓字型與圖片套用
        metrics = await page.evaluate(() => {
          const docWidth = document.documentElement.scrollWidth;
          const winWidth = window.innerWidth;
          // 若某祖先以 overflow-x: hidden/clip 裁切，該元素不會造成頁面捲動，
          // 屬於裝飾性元素（如模糊光暈），不列為溢出違規。
          const isClippedByAncestor = (el) => {
            let p = el.parentElement;
            while (p && p !== document.documentElement) {
              const ox = getComputedStyle(p).overflowX;
              if (ox === "hidden" || ox === "clip" || ox === "auto" || ox === "scroll") return true;
              p = p.parentElement;
            }
            return false;
          };
          const offenders = [];
          const els = document.querySelectorAll("body *");
          for (const el of els) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > winWidth + 2 && !isClippedByAncestor(el)) {
              offenders.push({
                tag: el.tagName.toLowerCase(),
                cls: (el.className && String(el.className).slice(0, 80)) || "",
                right: Math.round(r.right),
              });
              if (offenders.length >= 8) break;
            }
          }
          return { docWidth, winWidth, offenders };
        });
      } catch (e) {
        error = String(e?.message ?? e);
      }

      const screenshotName = `${route.name}-${vp.name}.png`;
      try {
        await page.screenshot({ path: path.join(outDir, screenshotName), fullPage: true });
      } catch {
        /* ignore screenshot errors */
      }

      const overflow = metrics ? metrics.docWidth - metrics.winWidth : 0;
      const pass = !error && overflow <= OVERFLOW_TOLERANCE && (metrics?.offenders.length ?? 0) === 0;
      if (!pass) failures++;

      results.push({
        route: route.path,
        viewport: vp.name,
        width: vp.width,
        pass,
        overflowPx: overflow,
        offenders: metrics?.offenders ?? [],
        consoleErrors: consoleErrors.slice(0, 5),
        error,
        screenshot: screenshotName,
      });

      const status = pass ? "✅" : "❌";
      console.log(
        `${status} ${route.path.padEnd(22)} @ ${vp.name.padEnd(7)} overflow=${overflow}px offenders=${metrics?.offenders.length ?? "-"}${error ? ` error=${error}` : ""}`,
      );
      await page.close();
    }
    await context.close();
  }

  await browser.close();
  if (previewChild) previewChild.kill();

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    total: results.length,
    failures,
    results,
  };
  await writeFile(path.join(outDir, "report.json"), JSON.stringify(summary, null, 2));
  await writeFile(path.join(outDir, "report.md"), toMarkdown(summary));

  console.log(
    `\n[layout-audit] 完成：${results.length - failures}/${results.length} 通過，報告於 ${path.relative(process.cwd(), outDir)}`,
  );
  process.exit(failures > 0 ? 1 : 0);
}

function toMarkdown(summary) {
  const lines = [
    "# 富詠 TMS 排版驗收報告",
    "",
    `- 產生時間：${summary.generatedAt}`,
    `- 站台：${summary.baseUrl}`,
    `- 結果：**${summary.total - summary.failures}/${summary.total} 通過**`,
    "",
    "| 頁面 | 視窗 | 結果 | 溢出(px) | 超寬元素 |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const r of summary.results) {
    lines.push(
      `| \`${r.route}\` | ${r.viewport} | ${r.pass ? "✅" : "❌"} | ${r.overflowPx} | ${r.offenders.length} |`,
    );
  }
  return lines.join("\n") + "\n";
}

run().catch((e) => {
  console.error("[layout-audit] 執行失敗:", e);
  process.exit(2);
});
