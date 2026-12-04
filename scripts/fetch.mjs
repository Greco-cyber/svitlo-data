// Відкриває сторінку ДТЕК справжнім безголовим браузером (Playwright/Chromium), щоб пройти
// антибот Imperva, і зберігає HTML у outputs/kyiv-region.html.
// Спрощена копія scripts/fetch_regions_playwright.mjs з outage-data-ua (MIT, Alexander Tartmin).
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const URL = process.env.DTEK_URL || 'https://www.dtek-krem.com.ua/ua/shutdowns';
const OUT = 'outputs/kyiv-region.html';
const MAX_RETRY = Number(process.env.MAX_FETCH_RETRY || 4);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const good = html => html && html.length > 1500 &&
  html.includes('DisconSchedule.fact') && html.includes('DisconSchedule.preset');

await fs.mkdir('outputs', { recursive: true });
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  locale: 'uk-UA',
  timezoneId: 'Europe/Kyiv',
});

let html = '';
for (let attempt = 1; attempt <= MAX_RETRY; attempt++) {
  const page = await ctx.newPage();
  try {
    console.log(`[INFO] attempt ${attempt}/${MAX_RETRY} ${URL}`);
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 120_000 });
    await page.waitForTimeout(500);
    html = await page.content();
    if (good(html)) break;
    console.warn(`[WARN] suspect HTML: ${html.length} bytes`);
  } catch (e) {
    console.warn(`[WARN] ${e?.message || e}`);
  } finally {
    await page.close();
  }
  if (attempt < MAX_RETRY) await sleep(2000 * attempt + Math.floor(Math.random() * 400));
}
await browser.close();

if (good(html)) {
  await fs.writeFile(OUT, html);
  console.log(`[OK] saved ${OUT} (${html.length} bytes)`);
} else {
  // Не пишемо файл: parse_fact.js тоді лише позначить помилку, а старі дані залишаться.
  console.warn('[WARN] DTEK page not fetched — keeping previous data');
}
