// Link preview picture: screenshots scripts/og-image.html with headless Chrome into
// public/images/og.jpg, 1200×630.
// Run by hand after changing the design: `node scripts/og-image.mjs [path to chrome]`.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const CHROMES = [
  process.argv[2],
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const chrome = CHROMES.find((p) => existsSync(p));
if (!chrome) throw new Error('Chrome not found: pass its path as the first argument');

const root = resolve(import.meta.dirname, '..');
const page = pathToFileURL(join(root, 'scripts/og-image.html')).href;
const out = join(root, 'public/images/og.jpg');
const tmp = mkdtempSync(join(tmpdir(), 'og-'));
const shot = join(tmp, 'shot.png');

try {
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    `--user-data-dir=${join(tmp, 'profile')}`,
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    // Give the images time to load before the shot.
    '--virtual-time-budget=5000',
    `--screenshot=${shot}`,
    page,
  ]);
  await sharp(shot).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  console.log('wrote', out);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
