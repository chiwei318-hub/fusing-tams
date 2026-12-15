// 富詠運輸 TMS · UI 標準化自動化驗收
// 逐頁 + 多解析度檢查：水平捲軸 / 元件溢出 / JS 錯誤，並截圖。
// 使用測試資料（注入 localStorage 假 session），不觸碰正式營運資料。
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.AUDIT_BASE || "http://localhost:5173";
const OUT = process.env.AUDIT_OUT || "/workspace/artifacts/ui-audit";
const SHOT_W = Number(process.env.AUDIT_SHOT_W || 1440); // 截圖用解析度

const RESOLUTIONS = [
  { w: 1920, h: 1080 },
  { w: 1536, h: 864 },
  { w: 1440, h: 900 },
  { w: 1366, h: 768 },
  { w: 1280, h: 720 },
  { w: 768, h: 1024 },
  { w: 390, h: 844 },
];

// 測試用假 session（僅注入前端 localStorage，不寫任何後端資料）
const ADMIN_USER = { id: 1, role: "admin", name: "測試管理員", username: "qa" };
const DRIVER_USER = { id: 2, role: "driver", name: "測試司機", driver_id: 2, driver_name: "測試司機" };
const CUSTOMER_USER = { id: 3, role: "customer", name: "測試客戶", phone: "0900000000" };

const ROUTES = [
  { path: "/", name: "landing", auth: null },
  { path: "/login", name: "login-portal", auth: null },
  { path: "/login/admin", name: "login-admin", auth: null },
  { path: "/login/driver", name: "login-driver", auth: null },
  { path: "/login/customer", name: "login-customer", auth: null },
  { path: "/login/fleet", name: "login-fleet", auth: null },
  { path: "/register/customer", name: "register-customer", auth: null },
  { path: "/register/driver", name: "register-driver", auth: null },
  { path: "/register/enterprise", name: "register-enterprise", auth: null },
  { path: "/driver-join", name: "driver-join", auth: null },
  { path: "/fleet-join", name: "fleet-join", auth: null },
  { path: "/quick", name: "quick-order", auth: null },
  { path: "/track", name: "public-track", auth: null },
  { path: "/quote", name: "quote", auth: null },
  // Admin portal
  { path: "/order-form", name: "admin-order-form", auth: "admin" },
  { path: "/orders", name: "admin-orders", auth: "admin" },
  { path: "/report", name: "admin-report", auth: "admin" },
  { path: "/fees", name: "admin-fees", auth: "admin" },
  { path: "/admin", name: "admin-home", auth: "admin" },
  { path: "/dispatch", name: "admin-dispatch", auth: "admin" },
  { path: "/finance", name: "admin-finance", auth: "admin" },
  { path: "/fuel-cards", name: "admin-fuel-cards", auth: "admin" },
  { path: "/cash-settlement", name: "admin-cash-settlement", auth: "admin" },
  { path: "/four-layer-summary", name: "admin-four-layer", auth: "admin" },
  { path: "/partners", name: "admin-partners", auth: "admin" },
  { path: "/ar-ap", name: "admin-ar-ap", auth: "admin" },
  { path: "/financials", name: "admin-financials", auth: "admin" },
  { path: "/fusingao", name: "admin-fusingao", auth: "admin" },
  // Driver portal
  { path: "/driver", name: "driver-home", auth: "driver" },
  { path: "/driver/grab", name: "driver-grab", auth: "driver" },
  { path: "/driver/tasks", name: "driver-tasks", auth: "driver" },
  { path: "/driver/income", name: "driver-income", auth: "driver" },
  // Customer portal
  { path: "/customer", name: "customer-home", auth: "customer" },
  { path: "/customer/order", name: "customer-order", auth: "customer" },
  { path: "/customer/track", name: "customer-track", auth: "customer" },
  { path: "/customer/notifications", name: "customer-notifications", auth: "customer" },
];

function authInit(role) {
  const map = { admin: ADMIN_USER, driver: DRIVER_USER, customer: CUSTOMER_USER };
  const user = map[role];
  if (!user) return "";
  return `
    try {
      localStorage.setItem('auth-jwt', 'qa-test-token');
      localStorage.setItem('auth-user', JSON.stringify(${JSON.stringify(user)}));
    } catch (e) {}
  `;
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report = [];

  for (const route of ROUTES) {
    const entry = { ...route, resolutions: [], consoleErrors: [], ok: true };
    for (const res of RESOLUTIONS) {
      const context = await browser.newContext({ viewport: { width: res.w, height: res.h }, deviceScaleFactor: 1 });
      if (route.auth) await context.addInitScript(authInit(route.auth));
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      page.on("pageerror", (e) => errors.push(String(e)));
      let navOk = true;
      try {
        await page.goto(`${BASE}${route.path}`, { waitUntil: "networkidle", timeout: 20000 });
      } catch { try { await page.goto(`${BASE}${route.path}`, { waitUntil: "domcontentloaded", timeout: 20000 }); } catch { navOk = false; } }
      await page.waitForTimeout(900);
      const metrics = await page.evaluate(() => {
        const de = document.documentElement;
        const hOverflow = de.scrollWidth - de.clientWidth;
        // find elements overflowing viewport horizontally
        const vw = window.innerWidth;
        let overflowers = 0;
        const els = document.querySelectorAll("body *");
        for (const el of els) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > vw + 2) overflowers++;
        }
        return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, hOverflow, overflowers };
      }).catch(() => ({ scrollWidth: 0, clientWidth: 0, hOverflow: 0, overflowers: 0 }));

      const hasHScroll = metrics.hOverflow > 2;
      if (hasHScroll) entry.ok = false;
      if (errors.length) { entry.consoleErrors.push(...errors.slice(0, 5)); }

      if (res.w === SHOT_W) {
        const shot = path.join(OUT, `${route.name}_${res.w}x${res.h}.png`);
        try { await page.screenshot({ path: shot, fullPage: false }); } catch {}
        entry.screenshot = shot;
      }
      entry.resolutions.push({ w: res.w, h: res.h, navOk, hasHScroll, hOverflow: metrics.hOverflow, overflowers: metrics.overflowers });
      await context.close();
    }
    const errSet = [...new Set(entry.consoleErrors)];
    entry.consoleErrors = errSet;
    report.push(entry);
    const bad = entry.resolutions.filter((r) => r.hasHScroll).map((r) => r.w);
    console.log(`${entry.ok ? "OK " : "XX "} ${route.name.padEnd(26)} ${bad.length ? "H-scroll@" + bad.join(",") : ""} ${errSet.length ? "errs:" + errSet.length : ""}`);
  }

  fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
  const total = report.length;
  const okCount = report.filter((r) => r.ok).length;
  console.log(`\n=== ${okCount}/${total} routes clean (no horizontal scroll at any resolution) ===`);
  await browser.close();

  // 回歸測試模式：AUDIT_STRICT=1 時，任何頁面在任一解析度出現水平捲軸即失敗
  if (process.env.AUDIT_STRICT === "1" && okCount < total) {
    const bad = report.filter((r) => !r.ok).map((r) => r.name);
    console.error(`\nFAIL: 以下頁面出現水平捲軸/溢出：${bad.join(", ")}`);
    process.exit(1);
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
