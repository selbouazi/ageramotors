// Uso: node audit.mjs <url> [carpeta-salida]
// Capturas 1440 y 390, axe-core y Lighthouse móvil. Dependencias locales del proyecto:
//   npm i -D playwright @axe-core/playwright lighthouse chrome-launcher
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const url = process.argv[2];
const out = process.argv[3] || 'auditoria';
if (!url) { console.error('Uso: node audit.mjs <url> [carpeta-salida]'); process.exit(1); }
mkdirSync(out, { recursive: true });

const { chromium } = await import('playwright');
const { default: AxeBuilder } = await import('@axe-core/playwright');

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const report = { url, fecha: new Date().toISOString(), vistas: {}, axe: {}, lighthouse: {} };
for (const [name, width, height] of [['desktop-1440', 1440, 900], ['mobile-390', 390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500 });
  const page = await ctx.newPage();
  const errores = [];
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errores.push(String(e).slice(0, 200)));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
  report.vistas[name] = await page.evaluate(() => ({
    titulo: document.title,
    lang: document.documentElement.lang,
    h1: [...document.querySelectorAll('h1')].map((h) => h.innerText.slice(0, 80)),
    desbordeHorizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    imagenesRotas: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src.slice(0, 90)),
    imagenesSinAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
  }));
  report.vistas[name].erroresConsola = errores.slice(0, 10);
  if (name === 'desktop-1440') {
    const r = await new AxeBuilder({ page }).analyze();
    report.axe = {
      violaciones: r.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ayuda: v.help })),
    };
  }
  await ctx.close();
}
await browser.close();

try {
  const { default: lighthouse } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  const res = await lighthouse(url, { port: chrome.port, output: 'json', logLevel: 'error',
    onlyCategories: ['performance', 'accessibility', 'seo', 'best-practices'], formFactor: 'mobile' });
  await chrome.kill();
  const cats = res.lhr.categories;
  report.lighthouse = Object.fromEntries(Object.entries(cats).map(([k, v]) => [k, Math.round(v.score * 100)]));
  report.lighthouse.cls = res.lhr.audits['cumulative-layout-shift']?.displayValue;
  report.lighthouse.lcp = res.lhr.audits['largest-contentful-paint']?.displayValue;
} catch (e) {
  report.lighthouse = { error: String(e).slice(0, 300) };
}

writeFileSync(join(out, 'informe.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ lighthouse: report.lighthouse, axe: report.axe, vistas: report.vistas }, null, 2));
console.log(`\nCapturas e informe en ${out}/. Abre las capturas y revísalas.`);
const objetivo = ['performance', 'accessibility', 'seo'].every((k) => (report.lighthouse[k] ?? 0) >= 90);
console.log(objetivo ? 'Objetivo >= 90 alcanzado.' : 'Objetivo >= 90 NO alcanzado en alguna categoría: revisar.');
