import http from 'http';
import fs from 'fs';
import path from 'path';

const BASE = 'http://localhost:4329';
const PAGES = [
  '/',
  '/proxy-guide',
  '/cross-border',
  '/airports',
  '/u1s1-review',
  '/clients',
  '/404.html',
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/go/u1s1',
  '/go/weifeng',
  '/go/muguang',
  '/go/dalao',
  '/go/v2yun',
  '/go/lingmao'
];

function fetchUrl(urlPath) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const req = http.get(BASE + urlPath, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const loadMs = Date.now() - t0;
        resolve({
          path: urlPath,
          status: res.statusCode,
          loadMs,
          contentLength: data.length,
          hasTitle: /<title[^>]*>([\s\S]*?)<\/title>/i.test(data),
          hasH1: /<h1[^>]*>([\s\S]*?)<\/h1>/i.test(data),
          hasDescription: /name=["']description["']/i.test(data),
          hasCanonical: /rel=["']canonical["']/i.test(data),
          hasJsonLd: /application\/ld\+json/i.test(data),
          hasViewport: /name=["']viewport["']/i.test(data),
          dataSnippet: data.slice(0, 300)
        });
      });
    });
    req.on('error', (err) => {
      resolve({ path: urlPath, status: 0, error: err.message });
    });
  });
}

async function run() {
  console.log(`[QA] Starting site-launch-qa automated check against ${BASE}...`);
  const results = [];
  for (const p of PAGES) {
    const res = await fetchUrl(p);
    results.push(res);
    console.log(`  [${res.status}] ${res.path} (${res.loadMs || 0}ms, ${res.contentLength || 0} bytes)`);
  }

  const failed = results.filter(r => r.status >= 400 || r.status === 0);
  console.log(`\n[QA] Completed check of ${results.length} endpoints. Failed: ${failed.length}`);

  const report = {
    checked_at: new Date().toISOString(),
    base_url: BASE,
    total_endpoints: results.length,
    failed_endpoints: failed.length,
    results: results.map(r => ({
      path: r.path,
      status: r.status,
      loadMs: r.loadMs,
      contentLength: r.contentLength,
      hasTitle: r.hasTitle,
      hasH1: r.hasH1,
      hasDescription: r.hasDescription,
      hasCanonical: r.hasCanonical,
      hasJsonLd: r.hasJsonLd,
      hasViewport: r.hasViewport
    }))
  };

  fs.writeFileSync('D:/honlong博客1/flynode.blog/qa-test-results.json', JSON.stringify(report, null, 2), 'utf8');
  console.log('[QA] Saved report to qa-test-results.json');
}

run();
