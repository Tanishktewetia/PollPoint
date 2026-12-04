// Renders README screenshots and framed portfolio mockups from the seeded demo.
//   npm run build && node scripts/screenshots.mjs [outputDir]
import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { startDemo } from "./demo.mjs";

const out = resolve(process.argv[2] ?? "docs/assets/screenshots");
const raw = join(out, "raw");
await mkdir(raw, { recursive: true });

const demo = await startDemo({ production: true });
const browser = await chromium.launch({
  headless: true,
  channel: process.env.CI ? undefined : (process.env.PW_CHANNEL ?? "chrome"),
});
async function shot(page, name, opts = {}) {
  await page.waitForLoadState("networkidle");
  await page
    .getByText(/Loading your PollPoint space/)
    .waitFor({ state: "hidden" })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(raw, `${name}.png`), ...opts });
}

async function context(role, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  if (role)
    await ctx.addCookies([
      {
        name: "sb-127-auth-token",
        value: demo.sessions[role].cookie,
        domain: "127.0.0.1",
        path: "/",
      },
    ]);
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  return page;
}

async function answerDemographics(page) {
  const next = page.getByRole("button", { name: "Next", exact: true });
  await page.getByRole("spinbutton").fill("24");
  await next.click();
  await page
    .getByRole("combobox", { name: /monthly income/ })
    .selectOption({ index: 2 });
  await next.click();
  await page.getByRole("radio", { name: "Single", exact: true }).check();
  await next.click();
  await page
    .getByRole("combobox", { name: "Which country do you live in?" })
    .selectOption("IN");
  await next.click();
  await page
    .getByRole("radio", { name: "1–2 hours" })
    .check()
    .catch(() => page.getByRole("radio").nth(2).check());
  await next.click();
}

try {
  const { origin } = demo;
  // Public landing page.
  let page = await context(null);
  await page.goto(`${origin}/`);
  await page.evaluate(() => document.fonts.ready);
  await shot(page, "landing");
  await shot(page, "landing-full", { fullPage: true });

  // Participant flow.
  page = await context("participant");
  await page.goto(`${origin}/dashboard`);
  await shot(page, "dashboard");
  await page.goto(`${origin}/history`);
  await shot(page, "history");
  await page.goto(`${origin}/surveys/${demo.seeded.sampleAssignment}`);
  await answerDemographics(page);
  for (const name of ["Wireless earbuds", "Smartwatch"])
    await page
      .getByRole("checkbox", { name: new RegExp(name) })
      .check()
      .catch(() => {});
  await page.evaluate(() => scrollTo(0, 0));
  await shot(page, "survey-question");

  // Mobile: question and receipt.
  const mobile = await context("participant", { width: 390, height: 844 });
  await mobile.goto(`${origin}/dashboard`);
  await shot(mobile, "dashboard-mobile");
  await mobile.goto(`${origin}/surveys/${demo.seeded.sampleAssignment}`);
  await answerDemographics(mobile);
  await mobile.evaluate(() => scrollTo(0, 0));
  await shot(mobile, "survey-mobile");
  // Finish the survey for a real receipt.
  const next = mobile.getByRole("button", { name: "Next", exact: true });
  await mobile.getByRole("checkbox").first().check();
  await next.click();
  await mobile.getByRole("combobox").selectOption({ index: 1 });
  await next.click();
  await mobile.getByRole("radio").first().check();
  await next.click();
  await mobile.getByRole("textbox").fill("Wireless earbuds");
  await next.click();
  await mobile.getByRole("radio", { name: "Blue", exact: true }).check();
  await next.click();
  await next.click();
  await mobile.evaluate(() => scrollTo(0, 0));
  await shot(mobile, "review-mobile");
  await mobile.getByRole("button", { name: /Submit & earn/ }).click();
  await mobile.waitForURL(/\/complete$/);
  await shot(mobile, "receipt-mobile");

  // Admin workspace.
  page = await context("admin");
  await page.goto(`${origin}/admin`);
  await shot(page, "admin");
  await page
    .getByRole("link", { name: /Reusable bottle adoption study/ })
    .click();
  await page.waitForURL(/\/admin\/surveys\/[0-9a-f-]+$/);
  await shot(page, "builder");
  await page.goto(`${origin}/admin/users`);
  await shot(page, "roster");
  await page.goto(
    `${origin}/admin/surveys/e2000000-0000-4000-8000-000000000001/responses`,
  );
  await page
    .locator("summary")
    .nth(1)
    .click()
    .catch(() => {});
  await shot(page, "responses");
  await page.goto(`${origin}/admin/surveys/import`);
  await shot(page, "import");
  const adminMobile = await context("admin", { width: 390, height: 844 });
  await adminMobile.goto(`${origin}/admin/users`);
  await shot(adminMobile, "roster-mobile");
  await adminMobile.goto(`${origin}/admin`);
  await shot(adminMobile, "admin-mobile");

  // Framed mockups for the portfolio.
  const img = async (name) =>
    `data:image/png;base64,${(await readFile(join(raw, `${name}.png`))).toString("base64")}`;
  const mockups = [
    {
      file: "01-pollpoint-overview",
      kicker: "Full-stack survey platform",
      title: "Ask better questions.<br><em>Reward every answer.</em>",
      body: "Build, approve and send surveys. Reward every completion from an append-only ledger.<br><br><b>Next.js 16 · React 19 · Supabase · PostgreSQL RLS · Gemini</b>",
      desktop: "landing",
      phone: null,
    },
    {
      file: "02-participant-dashboard",
      kicker: "For participants",
      title: "Surveys picked for you,<br><em>points you can trust.</em>",
      body: "Live balance from an append-only ledger, one fixed award per completion, and a receipt for every answer.",
      desktop: "dashboard",
      phone: "receipt-mobile",
    },
    {
      file: "03-survey-experience",
      kicker: "Survey runner",
      title: "One question at a time,<br><em>checked as you go.</em>",
      body: "Required answers are enforced in the UI and again in PostgreSQL. Review everything before one atomic submit.",
      desktop: "survey-question",
      phone: "review-mobile",
    },
    {
      file: "04-admin-workspace",
      kicker: "For admins",
      title: "From a brief to a survey,<br><em>with a human in the loop.</em>",
      body: "Gemini drafts from .txt, .docx or .pdf. Admins edit, approve the exact version and push to chosen participants.",
      desktop: "builder",
      phone: "admin-mobile",
    },
  ];
  const canvas = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 2,
  });
  const mock = await canvas.newPage();
  await mock.goto(`${origin}/login`); // loads Manrope for the template
  for (const m of mockups) {
    await mock.setContent(
      template({
        ...m,
        desktop: await img(m.desktop),
        phone: m.phone && (await img(m.phone)),
      }),
    );
    await mock.evaluate(() => document.fonts.ready);
    await mock.screenshot({ path: join(out, `${m.file}.png`) });
  }
  console.log(`Screenshots written to ${out}`);
} finally {
  await browser.close();
  await demo.stop();
}

function template({ kicker, title, body, desktop, phone }) {
  return `<!doctype html><html><head><style>
  @import url("https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&display=block");
  *{box-sizing:border-box;margin:0}
  body{width:1600px;height:1000px;overflow:hidden;font-family:Manrope,Arial,sans-serif;
    background:radial-gradient(ellipse at 85% 0%,#2f7356 0,#205743 45%,#153e2e 100%);color:#fff;position:relative}
  .ring{position:absolute;border-radius:50%;border:90px solid #d8f47710}
  .copy{position:absolute;left:90px;top:96px;width:400px}
  .kicker{display:inline-block;font-size:15px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#d8f477;
    border:1px solid #ffffff33;border-radius:999px;padding:9px 16px}
  h1{margin-top:30px;font-size:54px;line-height:1.08;font-weight:800;letter-spacing:-.02em}
  h1 em{font-style:normal;color:#d8f477}
  p{margin-top:26px;font-size:20px;line-height:1.6;color:#ffffffd0}
  p b{color:#d8f477;font-size:17px;font-weight:700}
  .brand{position:absolute;left:90px;bottom:80px;display:flex;align-items:center;gap:14px;font-size:26px;font-weight:800}
  .brand i{width:46px;height:46px;border-radius:14px;background:#d8f477;display:grid;place-items:center}
  .browser{position:absolute;left:640px;top:110px;width:900px;border-radius:18px;overflow:hidden;background:#fff;
    box-shadow:0 50px 100px -30px #0009,0 0 0 1px #ffffff22}
  .bar{height:44px;background:#eef0ea;display:flex;align-items:center;gap:8px;padding:0 18px}
  .bar span{width:13px;height:13px;border-radius:50%}
  .url{margin-left:18px;flex:1;max-width:420px;height:26px;border-radius:8px;background:#fff;color:#53645b;font-size:13px;
    display:flex;align-items:center;padding-left:14px;font-weight:600}
  .browser img{display:block;width:100%}
  .phone{position:absolute;left:465px;top:400px;width:260px;padding:12px;border-radius:46px;background:#0f1f19;
    box-shadow:0 50px 90px -20px #000b,0 0 0 2px #ffffff22}
  .phone img{display:block;width:100%;height:520px;object-fit:cover;object-position:top;border-radius:36px}
  .notch{position:absolute;left:50%;top:22px;transform:translateX(-50%);width:90px;height:26px;border-radius:20px;background:#0f1f19}
  </style></head><body>
  <div class="ring" style="width:700px;height:700px;right:-260px;bottom:-380px"></div>
  <div class="ring" style="width:420px;height:420px;left:-200px;top:-200px;border-width:60px"></div>
  <div class="copy"><span class="kicker">${kicker}</span><h1>${title}</h1><p>${body}</p></div>
  <div class="brand"><i><svg width="28" height="28" viewBox="0 0 64 64"><path d="M17 46V29h7v17zm12 0V18h7v28zm12 0V24h7v22z" fill="#205743"/></svg></i>PollPoint<span style="color:#d8f477;margin-left:-12px">.</span></div>
  <div class="browser" style="${phone ? "" : "left:560px;width:980px"}"><div class="bar"><span style="background:#ff5f57"></span><span style="background:#febc2e"></span><span style="background:#28c840"></span><div class="url">pollpoint.vercel.app</div></div>
  <img src="${desktop}" style="height:620px;object-fit:cover;object-position:top"></div>
  ${phone ? `<div class="phone"><img src="${phone}"></div>` : ""}
  </body></html>`;
}
