import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Automated IndexNow submission script for Stage 1.
 * Usage:
 *   SITE_URL=https://yourdomain.com INDEXNOW_KEY=yourkey node scripts/submit-indexnow.mjs
 */
const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '');
const key = (process.env.INDEXNOW_KEY || '').trim();

if (!siteUrl || !key) {
  console.log('Skipping IndexNow submission: SITE_URL and INDEXNOW_KEY env vars are required.');
  process.exit(0);
}

const sitemapPath = resolve(process.cwd(), 'dist', 'sitemap-0.xml');
const xml = readFileSync(sitemapPath, 'utf8');
const urlList = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g))
  .map((m) => m[1].trim())
  .filter(Boolean);

if (urlList.length === 0) {
  console.error('No URLs found in dist/sitemap-0.xml');
  process.exit(1);
}

const host = new URL(siteUrl).host;
const payload = {
  host,
  key,
  keyLocation: `${siteUrl}/${key}.txt`,
  urlList,
};

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow submitted ${urlList.length} URLs -> HTTP ${response.status}`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
