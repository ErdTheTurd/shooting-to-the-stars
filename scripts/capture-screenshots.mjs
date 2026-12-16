import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import path from 'path';

const OUT = '/opt/cursor/artifacts';
const BASE = process.env.BASE_URL || 'http://localhost:5173';

async function shot(page, name) {
  await page.waitForTimeout(400);
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved', file);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
  await page.goto(BASE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#game');
  await page.waitForTimeout(400);
  /* show EASY default, then nudge to NORMAL for a clear mid-slider shot */
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200);
  await shot(page, 'title-screen.png');
  await shot(page, 'difficulty-slider.png');

  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  await shot(page, 'character-creator.png');

  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__STS_DEBUG?.invuln(true));
  await page.waitForTimeout(2200);
  await shot(page, 'gameplay.png');

  await page.evaluate(() => window.__STS_DEBUG?.forceDie());
  await page.waitForTimeout(900);
  await shot(page, 'game-over.png');

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});