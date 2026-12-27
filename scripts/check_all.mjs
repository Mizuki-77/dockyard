#!/usr/bin/env node
/**
 * Unified local QA gate runner for Dockyard.
 *
 * Usage:
 *   node scripts/check_all.mjs
 *   node scripts/check_all.mjs --skip-build
 *   node scripts/check_all.mjs --no-smoke
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const skipBuild = args.has('--skip-build');
const noSmoke = args.has('--no-smoke');

const pyEnv = {
  ...process.env,
  PYTHONIOENCODING: 'utf-8',
  PYTHONUTF8: '1',
};

const astroBin = path.join(ROOT, 'node_modules', 'astro', 'astro.js');
const useDirectAstro = fs.existsSync(astroBin);
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const pyCmd = process.env.PYTHON || 'python';

const steps = [
  { name: 'Line endings (LF / CRLF)', cmd: pyCmd, args: ['scripts/check_line_endings.py'] },
  {
    name: 'Data validation (strict + dup-key + overrides + i18n)',
    cmd: pyCmd,
    args: ['scripts/validate.py', '--strict'],
  },
  { name: 'Validator selftest', cmd: pyCmd, args: ['scripts/selftest.py'] },
  { name: 'Cross-layer data audit', cmd: pyCmd, args: ['scripts/audit_data.py'] },
  { name: 'Operation-battle link tests', cmd: pyCmd, args: ['scripts/test_operation_links.py'] },
  useDirectAstro
    ? { name: 'Astro type & template check', cmd: process.execPath, args: [astroBin, 'check'] }
    : { name: 'Astro type & template check', cmd: npxCmd, args: ['astro', 'check'] },
  ...(skipBuild
    ? []
    : [
        useDirectAstro
          ? { name: 'Astro static build', cmd: process.execPath, args: [astroBin, 'build'] }
          : { name: 'Astro static build', cmd: npxCmd, args: ['astro', 'build'] },
      ]),
  {
    name: 'Rendered slice range check (zh+en)',
    cmd: pyCmd,
    args: ['scripts/check_slice_in_range.py', '--locale', 'all'],
  },
  { name: 'Rendered EN HTML Hanzi gate', cmd: pyCmd, args: ['scripts/check_en_html.py'] },
  ...(noSmoke ? [] : [{ name: 'Headless browser smoke (wrangler dev)', cmd: process.execPath, args: ['scripts/smoke.mjs'] }]),
];

const total = steps.length;
const tAll = Date.now();

for (let i = 0; i < total; i++) {
  const s = steps[i];
  console.log(`\n========== [${i + 1}/${total}] ${s.name} ==========`);
  const t0 = Date.now();
  const res = spawnSync(s.cmd, s.args, {
    cwd: ROOT,
    env: pyEnv,
    stdio: 'inherit',
  });
  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  if (res.error) {
    console.error(`\nFAIL [${i + 1}/${total}] ${s.name} (${dt}s): ${res.error.message}`);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`\nFAIL [${i + 1}/${total}] ${s.name} (${dt}s) exited with ${res.status}`);
    process.exit(res.status || 1);
  }
  console.log(`PASS [${i + 1}/${total}] ${s.name} (${dt}s)`);
}

const totalSec = ((Date.now() - tAll) / 1000).toFixed(1);
console.log(`\nALL ${total}/${total} GATES PASSED in ${totalSec}s.`);
