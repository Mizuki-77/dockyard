#!/usr/bin/env node
/**
 * Automated end-to-end smoke test for Dockyard (Worker + Astro + client JS).
 *
 * Usage:
 *   node scripts/smoke.mjs                       # starts local wrangler dev
 *   node scripts/smoke.mjs --url https://dockyard.top
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HAN_RE = /[\u4e00-\u9fff]/;

function parseArgs(argv) {
  let baseUrl = '';
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--url' && argv[i + 1]) {
      baseUrl = argv[++i].replace(/\/+$/, '');
    } else if (argv[i].startsWith('--url=')) {
      baseUrl = argv[i].slice(6).replace(/\/+$/, '');
    }
  }
  return { baseUrl };
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 8787;
      srv.close(() => resolve(port));
    });
  });
}

function findBrowserExecutable() {
  if (process.env.SMOKE_BROWSER_PATH && fs.existsSync(process.env.SMOKE_BROWSER_PATH)) {
    return process.env.SMOKE_BROWSER_PATH;
  }
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        ]
      : [
          '/usr/bin/google-chrome',
          '/usr/bin/chromium-browser',
          '/usr/bin/chromium',
          '/usr/bin/microsoft-edge',
        ];
  return candidates.find((p) => fs.existsSync(p));
}

function killProcessTree(child) {
  if (!child || child.exitCode !== null) return;
  try {
    child.kill('SIGTERM');
  } catch {
    // Ignore already exited
  }
  if (process.platform === 'win32' && child.pid) {
    try {
      execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } catch {
      // Ignore if process already closed
    }
  }
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/`, { redirect: 'manual' });
      if (res.status >= 200 && res.status < 400) return;
    } catch {
      // Still booting
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for local wrangler dev at ${url}`);
}

function parseClockMinutes(text) {
  const s = (text || '').trim();
  const full = /^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  if (full) {
    const iso = `${full[1]}T${full[2].padStart(2, '0')}:${full[3]}:${full[4] ?? '00'}Z`;
    const ms = Date.parse(iso);
    return Number.isFinite(ms) ? ms / 60000 : NaN;
  }
  const hm = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  return NaN;
}

function parseRgb(str) {
  const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(str || '');
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function relLuminance([r, g, b]) {
  const ch = [r, g, b].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrastRatio(rgbA, rgbB) {
  const l1 = relLuminance(rgbA);
  const l2 = relLuminance(rgbB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function makeAssert(results) {
  return (ok, label, detail = '') => {
    results.push({ ok, label, detail });
    const mark = ok ? '✓' : '✗';
    console.log(`  ${mark} ${label}${detail ? ` — ${detail}` : ''}`);
  };
}

async function runHttpChecks(baseUrl, assert) {
  console.log('\n[1/4] Worker API, 404 HTML, and data JSON');

  const healthRes = await fetch(`${baseUrl}/api/health`);
  const healthBody = await healthRes.json().catch(() => null);
  assert(
    healthRes.status === 200 && healthBody?.ok === true,
    '/api/health returns 200 ok:true',
    `status=${healthRes.status} body=${JSON.stringify(healthBody)}`,
  );

  const zh404 = await fetch(`${baseUrl}/this-route-does-not-exist/`);
  const zh404Text = await zh404.text();
  assert(
    zh404.status === 404 &&
      (zh404.headers.get('content-type') || '').includes('text/html') &&
      zh404Text.length > 1000 &&
      zh404Text.includes('lang="zh-CN"'),
    'ZH 404 returns styled HTML with lang="zh-CN"',
    `status=${zh404.status} len=${zh404Text.length}`,
  );

  const en404 = await fetch(`${baseUrl}/en/this-route-does-not-exist/`);
  const en404Text = await en404.text();
  assert(
    en404.status === 404 &&
      (en404.headers.get('content-type') || '').includes('text/html') &&
      en404Text.length > 1000 &&
      en404Text.includes('lang="en"'),
    'EN 404 returns styled HTML with lang="en"',
    `status=${en404.status} len=${en404Text.length}`,
  );

  const srcRes = await fetch(`${baseUrl}/data/sources.json`);
  const srcJson = await srcRes.json().catch(() => null);
  assert(
    srcRes.status === 200 && srcJson !== null && typeof srcJson === 'object',
    '/data/sources.json returns 200 valid JSON',
    `status=${srcRes.status}`,
  );

  const imgRedirectRes = await fetch(
    `${baseUrl}/img/ships/bismarck-1940-atlantic-broadside.jpg`,
    { redirect: 'manual' },
  );
  const expectedImgLoc = 'https://img.dockyard.top/img/ships/bismarck-1940-atlantic-broadside.jpg';
  assert(
    imgRedirectRes.status === 301 && imgRedirectRes.headers.get('location') === expectedImgLoc,
    'Legacy /img/* redirects 301 to R2 custom domain',
    `status=${imgRedirectRes.status} location=${imgRedirectRes.headers.get('location')}`,
  );

  const r2HeadRes = await fetch(expectedImgLoc, { method: 'HEAD' });
  assert(
    r2HeadRes.status === 200 && (r2HeadRes.headers.get('content-type') || '').includes('image/jpeg'),
    'R2 image domain returns 200 image/jpeg',
    `status=${r2HeadRes.status} type=${r2HeadRes.headers.get('content-type')}`,
  );
}

function trackErrors(page) {
  const errors = [];
  const onConsole = (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignore third-party Cloudflare Insights beacon blocking in offline/local runs
      if (txt.includes('cloudflareinsights.com')) return;
      errors.push(`console.error: ${txt}`);
    }
  };
  const onPageError = (err) => {
    errors.push(`pageerror: ${err.message}`);
  };
  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  return {
    errors,
    stop() {
      page.off('console', onConsole);
      page.off('pageerror', onPageError);
    },
  };
}

async function runReplayChecks(browser, baseUrl, assert) {
  console.log('\n[2/4] BattleReplay playback, pause, and phase switch');
  const pagesToTest = ['/battles/midway/', '/en/battles/barents-sea/'];

  for (const route of pagesToTest) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const tracker = trackErrors(page);
    try {
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
      const canvas = page.locator('canvas[data-role="canvas"]').first();
      await canvas.waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);

      const canvasInfo = await canvas.evaluate((el) => {
        const ctx = el.getContext('2d');
        let nonBlank = 0;
        if (ctx && el.width > 0 && el.height > 0) {
          for (let gx = 1; gx <= 9; gx++) {
            for (let gy = 1; gy <= 9; gy++) {
              const x = Math.min(el.width - 1, Math.floor((el.width * gx) / 10));
              const y = Math.min(el.height - 1, Math.floor((el.height * gy) / 10));
              const px = ctx.getImageData(x, y, 1, 1).data;
              if (px[3] > 0) nonBlank++;
            }
          }
        }
        return { width: el.width, height: el.height, nonBlank };
      });
      assert(
        canvasInfo.width > 200 && canvasInfo.height > 150 && canvasInfo.nonBlank > 0,
        `${route} canvas painted`,
        `${canvasInfo.width}x${canvasInfo.height}, nonBlank=${canvasInfo.nonBlank}/81`,
      );

      const clockLoc = page.locator('[data-role="clock"]').first();
      const speedBtn = page.locator('[data-role="speed"]').first();
      const playBtn = page.locator('[data-role="play"]').first();

      const t0Str = (await clockLoc.textContent())?.trim() || '';
      const t0 = parseClockMinutes(t0Str);

      await speedBtn.click();
      await speedBtn.click();
      await playBtn.click();
      await page.waitForTimeout(1200);

      const t1Str = (await clockLoc.textContent())?.trim() || '';
      const t1 = parseClockMinutes(t1Str);
      assert(
        Number.isFinite(t0) && Number.isFinite(t1) && t1 > t0,
        `${route} clock advances on Play`,
        `${t0Str} -> ${t1Str}`,
      );

      await playBtn.click();
      const tPausedStr = (await clockLoc.textContent())?.trim() || '';
      await page.waitForTimeout(700);
      const tAfterPauseStr = (await clockLoc.textContent())?.trim() || '';
      assert(
        tAfterPauseStr === tPausedStr,
        `${route} Pause stops clock cleanly`,
        `${tPausedStr} == ${tAfterPauseStr}`,
      );

      const phaseBtns = page.locator('.breplay__phase-btn');
      if ((await phaseBtns.count()) >= 3) {
        await phaseBtns.nth(2).click();
        await page.waitForTimeout(200);
        const tp0Str = (await clockLoc.textContent())?.trim() || '';
        const tp0 = parseClockMinutes(tp0Str);
        await playBtn.click();
        await page.waitForTimeout(1000);
        const tp1Str = (await clockLoc.textContent())?.trim() || '';
        const tp1 = parseClockMinutes(tp1Str);
        await playBtn.click();
        assert(
          Number.isFinite(tp0) && Number.isFinite(tp1) && tp1 > tp0,
          `${route} Phase 3 advances on Play`,
          `${tp0Str} -> ${tp1Str}`,
        );
      }

      assert(
        tracker.errors.length === 0,
        `${route} zero console/page errors`,
        tracker.errors.slice(0, 3).join('; '),
      );
    } finally {
      tracker.stop();
      await context.close();
    }
  }
}

async function runFunctionalChecks(browser, baseUrl, assert) {
  console.log('\n[3/4] Core interactive flows & EN/data integrity');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const tracker = trackErrors(page);

  try {
    // /en/weapons/
    await page.goto(`${baseUrl}/en/weapons/`, { waitUntil: 'networkidle', timeout: 30000 });
    const wStats = await page.evaluate(() => {
      const cards = document.querySelectorAll('a.wcard');
      let hanTitles = 0;
      for (const el of document.querySelectorAll('.wcard__title, a.wlink')) {
        if (/[\u4e00-\u9fff]/.test(el.textContent || '')) hanTitles++;
      }
      return { cardCount: cards.length, hanTitles };
    });
    assert(
      wStats.cardCount >= 300 && wStats.hanTitles === 0,
      '/en/weapons/ has >=300 cards and 0 Hanzi titles',
      `cards=${wStats.cardCount}, hanTitles=${wStats.hanTitles}`,
    );

    // /en/ships/yamato/ and /en/ships/musashi/
    for (const ship of ['yamato', 'musashi']) {
      await page.goto(`${baseUrl}/en/ships/${ship}/`, { waitUntil: 'networkidle', timeout: 30000 });
      const sStats = await page.evaluate(() => {
        let hanWlinks = 0;
        for (const a of document.querySelectorAll('a.wlink')) {
          if (/[\u4e00-\u9fff]/.test(a.textContent || '')) hanWlinks++;
        }
        const barbetteTexts = [];
        for (const row of document.querySelectorAll('.datarow[data-field="protection.armor.thickness"]')) {
          const k = row.querySelector('.datarow__k')?.textContent || '';
          if (/barbette/i.test(k) && /side/i.test(k)) {
            const v = (row.querySelector('.datarow__v')?.textContent || '').trim();
            barbetteTexts.push(v);
          }
        }
        return { hanWlinks, barbetteTexts };
      });
      const badOverride = sStats.barbetteTexts.some(
        (t) => /^103\s*mm\b/i.test(t) || /^28\s*mm\b/i.test(t),
      );
      const hasMain = sStats.barbetteTexts.some((t) => t.includes('560'));
      assert(
        sStats.hanWlinks === 0 && !badOverride && hasMain,
        `/en/ships/${ship}/ wlinks clean & 560 mm barbette intact`,
        `hanWlinks=${sStats.hanWlinks}, barbette=${JSON.stringify(sStats.barbetteTexts)}`,
      );
      if (ship === 'yamato') {
        const r2ImgStats = await page.evaluate(() => {
          const imgs = [...document.querySelectorAll('img[src^="https://img.dockyard.top/img/"]')];
          const loaded = imgs.filter((img) => img.complete && img.naturalWidth > 0).length;
          return { total: imgs.length, loaded };
        });
        assert(
          r2ImgStats.loaded >= 1,
          '/en/ships/yamato/ loads >=1 image from R2 custom domain',
          `loaded=${r2ImgStats.loaded}/${r2ImgStats.total}`,
        );
      }
    }

    // /en/battles/eastern-solomons-1942/ losscard__note EN check
    await page.goto(`${baseUrl}/en/battles/eastern-solomons-1942/`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    const lossStats = await page.evaluate(() => {
      const notes = [...document.querySelectorAll('.losscard__note')];
      const hanNotes = notes.filter((n) => /[\u4e00-\u9fff]/.test(n.textContent || '')).length;
      return { count: notes.length, hanNotes };
    });
    assert(
      lossStats.count > 0 && lossStats.hanNotes === 0,
      '/en/battles/eastern-solomons-1942/ losscard notes pure EN',
      `notes=${lossStats.count}, hanNotes=${lossStats.hanNotes}`,
    );

    // /en/battles/ — World Battle Atlas check (0 Hanzi, map + clusters + timeline + preview card)
    await page.goto(`${baseUrl}/en/battles/`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForSelector('.batlas__markers button', { timeout: 10000 });
    const atlasStats = await page.evaluate(() => {
      const root = document.querySelector('.batlas');
      const land = document.querySelector('.batlas__land');
      const rect = land ? land.getBoundingClientRect() : null;
      const dots = document.querySelectorAll('.batlas__dot').length;
      const clusters = [...document.querySelectorAll('.batlas__cluster')];
      const clusterSum = clusters.reduce((s, el) => s + Number(el.textContent || '0'), 0);
      const totalMarkers = dots + clusterSum;
      const hasHan = root ? /[\u4e00-\u9fff]/.test(root.textContent || '') : true;
      return {
        landW: rect ? Math.round(rect.width) : 0,
        landH: rect ? Math.round(rect.height) : 0,
        markerBtns: dots + clusters.length,
        totalMarkers,
        hasHan,
      };
    });
    assert(
      atlasStats.landW > 200 &&
        atlasStats.landH > 100 &&
        atlasStats.markerBtns > 10 &&
        atlasStats.totalMarkers >= 70 &&
        !atlasStats.hasHan,
      '/en/battles/ atlas renders land, >=70 battles, and 0 Hanzi',
      JSON.stringify(atlasStats),
    );

    // Direct wheel zoom (no Ctrl) shrinks native SVG viewBox & left-drag pans cleanly
    const parseVb = async () =>
      page.evaluate(() => {
        const vb = (document.querySelector('.batlas__svg')?.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
        return { x: vb[0] || 0, y: vb[1] || 0, w: vb[2] || 0, h: vb[3] || 0 };
      });
    const vpBox = await page.locator('.batlas__viewport').boundingBox();
    const vb0 = await parseVb();
    if (vpBox) {
      await page.mouse.move(vpBox.x + vpBox.width / 2, vpBox.y + vpBox.height / 2);
      await page.mouse.wheel(0, -320);
      await page.waitForTimeout(120);
      const vb1 = await parseVb();
      await page.mouse.down();
      await page.mouse.move(vpBox.x + vpBox.width / 2 - 80, vpBox.y + vpBox.height / 2 - 30, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(120);
      const vb2 = await parseVb();
      assert(
        vb1.w < vb0.w * 0.95 && (Math.abs(vb2.x - vb1.x) > 5 || Math.abs(vb2.y - vb1.y) > 2),
        '/en/battles/ direct wheel zoom & left-drag pan update SVG viewBox',
        `w:${vb0.w.toFixed(1)}->${vb1.w.toFixed(1)} x:${vb1.x.toFixed(1)}->${vb2.x.toFixed(1)}`,
      );
    }

    // Click year bar 1942 -> status updates to 18 battles & synced list banner appears
    await page.locator('.batlas__yrbtn[data-year="1942"]').click();
    await page.waitForTimeout(150);
    const status1942 = (await page.locator('.batlas [data-role="status"]').textContent()) || '';
    const bannerVisible = await page.locator('#batlas-list-banner').isVisible();
    assert(
      status1942.includes('18') && bannerVisible,
      '/en/battles/ year 1942 filter shows 18 battles & syncs list',
      `status="${status1942.trim()}" bannerVisible=${bannerVisible}`,
    );

    // Click Solomons preset & open a marker/cluster card
    await page.locator('.batlas__preset[data-preset="solomons"]').click();
    await page.waitForTimeout(450);
    await page.locator('.batlas__markers .batlas__dot--act, .batlas__markers .batlas__cluster').first().click();
    await page.waitForSelector('.batlas__card:not([hidden])', { timeout: 5000 });
    const cardLinks = await page.locator('.batlas__card a[href*="/en/battles/"]').count();
    assert(
      cardLinks >= 1,
      '/en/battles/ clicking Solomons marker opens card with battle link',
      `cardLinks=${cardLinks}`,
    );

    // /battles/ ZH atlas quick check
    await page.goto(`${baseUrl}/battles/`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForSelector('.batlas__markers button', { timeout: 10000 });
    const zhMarkers = await page.locator('.batlas__markers button').count();
    assert(zhMarkers > 10, '/battles/ ZH atlas renders markers', `markerBtns=${zhMarkers}`);

    // /en/compare/
    await page.goto(`${baseUrl}/en/compare/`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(400);
    const cmpStats = await page.evaluate(() => {
      const presets = [...document.querySelectorAll('#cmp-presets a, #cmp-presets button')];
      const visiblePresets = presets.filter((el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length > 0;
      }).length;
      const stageRect = document.getElementById('cmp-stage')?.getBoundingClientRect();
      const rowCount = document.querySelectorAll('#cmp-tbody tr').length;
      return { visiblePresets, stageTop: stageRect ? Math.round(stageRect.top) : -1, rowCount };
    });
    assert(
      cmpStats.visiblePresets > 0 &&
        cmpStats.visiblePresets <= 8 &&
        cmpStats.stageTop >= 0 &&
        cmpStats.stageTop < 800 &&
        cmpStats.rowCount > 0,
      '/en/compare/ presets folded, stage above fold, rows rendered',
      `visiblePresets=${cmpStats.visiblePresets}, stageTop=${cmpStats.stageTop}px, rows=${cmpStats.rowCount}`,
    );

    // /search/
    await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForFunction(
      () => {
        const t = document.getElementById('gs-stat')?.textContent || '';
        return t.length > 0 && !t.includes('载入') && !t.includes('Loading');
      },
      null,
      { timeout: 15000 },
    );
    await page.fill('#gs-q', 'Bismarck');
    await page.waitForFunction(
      () => document.querySelectorAll('#gs-results a').length >= 1,
      null,
      { timeout: 10000 },
    );
    const searchCount = await page.locator('#gs-results a').count();
    assert(searchCount >= 1, '/search/ returns results for "Bismarck"', `links=${searchCount}`);

    // Settings dialog persistence
    await page.locator('[data-settings-open]').first().click();
    await page.waitForSelector('#dy-settings-dialog[open]', { timeout: 5000 });
    await page.locator('input[name="dy-pref-theme"][value="dark"]').check({ force: true });
    await page.locator('input[name="dy-pref-font-size"][value="xl"]').check({ force: true });
    await page.waitForTimeout(150);
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    const persisted = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      fontSize: document.documentElement.dataset.fontSize,
    }));
    assert(
      persisted.theme === 'dark' && persisted.fontSize === 'xl',
      'Settings dialog persists dark + xl across reload',
      JSON.stringify(persisted),
    );

    assert(
      tracker.errors.length === 0,
      'Functional suite zero console/page errors',
      tracker.errors.slice(0, 3).join('; '),
    );
  } finally {
    tracker.stop();
    await context.close();
  }
}

async function runResponsiveAndContrastChecks(browser, baseUrl, assert) {
  console.log('\n[4/4] Responsive dark+xl+en layout & contrast matrix');
  const viewports = [
    { width: 1440, height: 900 },
    { width: 1200, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ];
  const routes = ['/en/', '/en/battles/', '/en/battles/barents-sea/', '/en/ships/hood/', '/en/compare/'];

  const context = await browser.newContext({
    viewport: viewports[0],
    colorScheme: 'dark',
  });
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem('wa.notice.seen.v1', '1');
      window.localStorage.setItem(
        'dockyard_prefs',
        JSON.stringify({
          theme: 'dark',
          fontSize: 'xl',
          density: 'normal',
          fontStyle: 'default',
          decor: 'on',
          motion: 'system',
        }),
      );
    } catch {
      // Ignore storage error
    }
  });

  const page = await context.newPage();
  const tracker = trackErrors(page);
  const overflows = [];

  try {
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of routes) {
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
        const ov = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (ov.scrollWidth > ov.innerWidth + 1) {
          overflows.push(`${vp.width}x${vp.height} ${route} (${ov.scrollWidth}>${ov.innerWidth})`);
        }
      }
    }
    assert(
      overflows.length === 0,
      'Zero horizontal overflow across 4 viewports x 5 routes (dark+xl+en)',
      overflows.join(', '),
    );

    // 390x844 mobile nav & Sign in button clipping
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/en/`, { waitUntil: 'networkidle', timeout: 30000 });
    const mobCheck = await page.evaluate(() => {
      const btn = document.querySelector('.navauth__btn');
      const rect = btn ? btn.getBoundingClientRect() : null;
      return {
        hasBtn: Boolean(btn),
        right: rect ? Math.round(rect.right) : 0,
        innerWidth: window.innerWidth,
      };
    });
    assert(
      !mobCheck.hasBtn || mobCheck.right <= mobCheck.innerWidth + 1,
      '390x844 EN .navauth__btn unclipped',
      `right=${mobCheck.right} innerWidth=${mobCheck.innerWidth}`,
    );

    await page.locator('button[aria-controls="mob-nav-drawer"]').first().click();
    await page.waitForSelector('#mob-nav-drawer:not([hidden])', { timeout: 5000 });
    const mobLinks = await page.locator('#mob-nav-drawer a:visible').count();
    assert(mobLinks >= 8, 'Mobile nav drawer shows >=8 links', `visible=${mobLinks}`);

    // 1440x900 Battle sidebar active leaf height & dark-mode .tag--dark contrast
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/en/battles/`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForSelector('.batlas__cluster', { timeout: 10000 });
    const clusterContrast = await page.evaluate(() => {
      const el = document.querySelector('.batlas__cluster');
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, ink: cs.color };
    });
    const clBg = clusterContrast ? parseRgb(clusterContrast.bg) : null;
    const clInk = clusterContrast ? parseRgb(clusterContrast.ink) : null;
    const clRatio = clBg && clInk ? contrastRatio(clBg, clInk) : 0;
    assert(
      clRatio >= 4.5,
      'Dark-mode .batlas__cluster WCAG contrast >= 4.5',
      `ratio=${clRatio.toFixed(2)} bg=${clusterContrast?.bg} ink=${clusterContrast?.ink}`,
    );

    await page.goto(`${baseUrl}/en/battles/barents-sea/`, { waitUntil: 'networkidle', timeout: 30000 });
    const leafAndTag = await page.evaluate(() => {
      const leaf = document.querySelector('.ctree__leaf--on');
      const leafRect = leaf ? leaf.getBoundingClientRect() : null;

      let sampleTag = document.querySelector('.tag--dark');
      let injected = false;
      if (!sampleTag) {
        sampleTag = document.createElement('span');
        sampleTag.className = 'tag tag--dark';
        sampleTag.textContent = 'Sample';
        document.body.appendChild(sampleTag);
        injected = true;
      }
      const cs = getComputedStyle(sampleTag);
      const result = {
        leafHeight: leafRect ? Math.round(leafRect.height) : -1,
        tagBg: cs.backgroundColor,
        tagInk: cs.color,
      };
      if (injected) sampleTag.remove();
      return result;
    });
    assert(
      leafAndTag.leafHeight > 0 && leafAndTag.leafHeight < 140,
      'Battle sidebar active leaf not vertically collapsed',
      `height=${leafAndTag.leafHeight}px`,
    );

    const bgRgb = parseRgb(leafAndTag.tagBg);
    const inkRgb = parseRgb(leafAndTag.tagInk);
    const ratio = bgRgb && inkRgb ? contrastRatio(bgRgb, inkRgb) : 0;
    assert(
      ratio >= 4.5,
      'Dark-mode .tag--dark WCAG contrast >= 4.5',
      `ratio=${ratio.toFixed(2)} bg=${leafAndTag.tagBg} ink=${leafAndTag.tagInk}`,
    );

    assert(
      tracker.errors.length === 0,
      'Responsive matrix zero console/page errors',
      tracker.errors.slice(0, 3).join('; '),
    );
  } finally {
    tracker.stop();
    await context.close();
  }
}

async function main() {
  const { baseUrl: cliUrl } = parseArgs(process.argv);
  let child = null;
  let browser = null;
  let baseUrl = cliUrl;
  const results = [];
  const assert = makeAssert(results);
  const tStart = Date.now();

  try {
    if (!baseUrl) {
      if (!fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
        throw new Error('dist/index.html not found — run `npm run build` first');
      }
      const port = await getFreePort();
      baseUrl = `http://127.0.0.1:${port}`;
      const wranglerBin = path.join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
      console.log(`Starting local wrangler dev on ${baseUrl} ...`);
      child = spawn(
        process.execPath,
        [wranglerBin, 'dev', '--port', String(port), '--ip', '127.0.0.1'],
        {
          cwd: ROOT,
          env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' },
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );
      let serverLog = '';
      child.stdout.on('data', (d) => {
        serverLog = (serverLog + d.toString()).slice(-4000);
      });
      child.stderr.on('data', (d) => {
        serverLog = (serverLog + d.toString()).slice(-4000);
      });
      try {
        await waitForServer(baseUrl, 45000);
      } catch (err) {
        console.error('wrangler dev tail log:\n' + serverLog);
        throw err;
      }
    } else {
      console.log(`Running live smoke against ${baseUrl} ...`);
    }

    await runHttpChecks(baseUrl, assert);

    const execPath = findBrowserExecutable();
    browser = await chromium.launch({
      headless: true,
      ...(execPath ? { executablePath: execPath } : {}),
    });

    await runReplayChecks(browser, baseUrl, assert);
    await runFunctionalChecks(browser, baseUrl, assert);
    await runResponsiveAndContrastChecks(browser, baseUrl, assert);
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (child) killProcessTree(child);
  }

  const failed = results.filter((r) => !r.ok);
  const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
  console.log(`\nSmoke summary: ${results.length - failed.length}/${results.length} passed in ${elapsed}s`);
  if (failed.length > 0) {
    console.error('Failed checks:');
    for (const f of failed) {
      console.error(`  x ${f.label}: ${f.detail}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Smoke test crashed:', err);
  process.exit(1);
});
