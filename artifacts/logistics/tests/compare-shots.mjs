import { chromium } from "playwright";
import fs from "node:fs";

const OUT = "/opt/cursor/artifacts";
fs.mkdirSync(OUT, { recursive: true });

const ADMIN = { id: 1, role: "admin", name: "測試管理員", username: "qa" };
const DRIVER = { id: 2, role: "driver", name: "測試司機", driver_id: 2, driver_name: "測試司機" };

const TARGETS = [
  { path: "/login", name: "login-portal", auth: null, w: 1440, h: 900 },
  { path: "/admin", name: "admin-home", auth: ADMIN, w: 1440, h: 900 },
  { path: "/orders", name: "admin-orders", auth: ADMIN, w: 1440, h: 900 },
  { path: "/order-form", name: "admin-order-form", auth: ADMIN, w: 1440, h: 900 },
  { path: "/driver", name: "driver-home", auth: DRIVER, w: 390, h: 844 },
];

function initScript(user) {
  if (!user) return "";
  return `try{localStorage.setItem('auth-jwt','qa');localStorage.setItem('auth-user',JSON.stringify(${JSON.stringify(user)}));}catch(e){}`;
}

async function shoot(base, tag) {
  const browser = await chromium.launch();
  for (const t of TARGETS) {
    const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h } });
    if (t.auth) await ctx.addInitScript(initScript(t.auth));
    const page = await ctx.newPage();
    try { await page.goto(`${base}${t.path}`, { waitUntil: "networkidle", timeout: 20000 }); }
    catch { try { await page.goto(`${base}${t.path}`, { waitUntil: "domcontentloaded", timeout: 15000 }); } catch {} }
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/${t.name}_${tag}.png` });
    await ctx.close();
    console.log(`${tag} ${t.name}`);
  }
  await browser.close();
}

await shoot(process.env.BEFORE_BASE || "http://localhost:5174", "before");
await shoot(process.env.AFTER_BASE || "http://localhost:5173", "after");
console.log("done");
