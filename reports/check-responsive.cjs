const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const pages = ['index.html', 'catalog.html', 'product.html?id=berry-layer-cake', 'cart.html', 'order.html', 'contacts.html', 'about.html'];
  const widths = [360, 430, 768, 1024, 1440];
  const checks = [];
  const out = process.env.REPORT_DIR || __dirname;
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of pages) {
      errors.length = 0;
      await page.goto(`${process.env.SITE_URL || 'http://127.0.0.1:8080'}/${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
      await page.evaluate(async () => {
        for (const image of document.images) image.loading = 'eager';
        await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
      });
      const check = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: innerWidth,
        missingAlt: [...document.images].filter(image => !image.hasAttribute('alt')).map(image => image.src),
        brokenImages: [...document.images].filter(image => !image.naturalWidth).map(image => image.src),
        unlabeledFields: [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter(field => !field.labels?.length && !field.getAttribute('aria-label') && !field.getAttribute('aria-labelledby')).map(field => field.id),
        h1Count: document.querySelectorAll('h1').length,
        lang: document.documentElement.lang,
        responsiveImages: document.querySelectorAll('picture source, img[srcset]').length,
        tableDisplay: document.querySelector('.product-table') ? getComputedStyle(document.querySelector('.product-table')).display : null,
        formColumns: document.querySelector('.form') ? getComputedStyle(document.querySelector('.form')).gridTemplateColumns : null,
      }));
      checks.push({ page: route, width, ...check, scriptErrors: [...errors] });
      if (process.env.CAPTURE_SCREENSHOTS === '1' && ((route === 'index.html' && [360, 1440].includes(width)) || (width === 360 && ['order.html', 'product.html?id=berry-layer-cake'].includes(route)))) {
        await page.screenshot({ path: path.join(out, `${route.split('.')[0]}-${width}.jpg`), type: 'jpeg', quality: 65, fullPage: false });
      }
    }
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'responsive-audit.json'), JSON.stringify({ checkedAt: new Date().toISOString(), baseUrl: process.env.SITE_URL || 'http://127.0.0.1:8080', widths, checks }, null, 2));
  const failures = checks.filter(check => check.scrollWidth > check.viewportWidth || check.missingAlt.length || check.brokenImages.length || check.unlabeledFields.length || check.scriptErrors.length || check.h1Count !== 1);
  console.log(JSON.stringify({ checks: checks.length, failures }, null, 2));
  process.exitCode = failures.length ? 1 : 0;
})().catch(error => { console.error(error); process.exit(1); });
