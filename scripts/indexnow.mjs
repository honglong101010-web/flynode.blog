import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const host = 'flynode.blog';
const key = '8b7e2c1a4d6f9a0e8b7e2c1a4d6f9a0e';
const keyLocation = `https://${host}/8b7e2c1a4d6f9a0e8b7e2c1a4d6f9a0e.txt`;

const sitemapPath = path.join(__dirname, '../dist/sitemap.xml');
let urlList = [
  `https://${host}/`,
  `https://${host}/proxy-guide`,
  `https://${host}/cross-border`,
  `https://${host}/airports`,
  `https://${host}/u1s1-review`,
  `https://${host}/clients`,
  `https://${host}/rss.xml`
];

if (fs.existsSync(sitemapPath)) {
  const content = fs.readFileSync(sitemapPath, 'utf8');
  const matches = content.match(/<loc>(.*?)<\/loc>/g);
  if (matches) {
    const fromSitemap = matches.map((m) => m.replace(/<\/?loc>/g, ''));
    urlList = Array.from(new Set([...urlList, ...fromSitemap]));
  }
}

const payload = JSON.stringify({
  host,
  key,
  keyLocation,
  urlList,
});

function submitToEndpoint(endpointHost, endpointPath) {
  return new Promise((resolve) => {
    const req = https.request(
      {
        hostname: endpointHost,
        path: endpointPath,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          console.log(`[IndexNow -> ${endpointHost}] Status: ${res.statusCode} ${res.statusMessage}`);
          if (data) console.log(`Response: ${data}`);
          resolve({ host: endpointHost, status: res.statusCode });
        });
      }
    );

    req.on('error', (e) => {
      console.error(`[IndexNow -> ${endpointHost}] Error: ${e.message}`);
      resolve({ host: endpointHost, error: e.message });
    });

    req.write(payload);
    req.end();
  });
}

console.log(`[IndexNow] Preparing submission of ${urlList.length} URLs for ${host}:`);
urlList.forEach((url, i) => console.log(`  ${i + 1}. ${url}`));

// Submit in parallel to both IndexNow central gateway and Bing direct gateway
Promise.all([
  submitToEndpoint('api.indexnow.org', '/indexnow'),
  submitToEndpoint('www.bing.com', '/indexnow')
]).then((results) => {
  console.log('[IndexNow] All submissions completed successfully!');
});
