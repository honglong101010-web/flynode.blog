import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const host = 'flynode.blog';
const key = '8b7e2c1a4d6f9a0e8b7e2c1a4d6f9a0e';
const keyLocation = `https://${host}/flynodeindexnow2026.txt`;

const sitemapPath = path.join(__dirname, '../dist/sitemap.xml');
let urlList = [
  `https://${host}/`,
  `https://${host}/proxy-guide`,
  `https://${host}/cross-border`,
  `https://${host}/airports`,
  `https://${host}/u1s1-review`,
  `https://${host}/clients`
];

if (fs.existsSync(sitemapPath)) {
  const content = fs.readFileSync(sitemapPath, 'utf8');
  const matches = content.match(/<loc>(.*?)<\/loc>/g);
  if (matches) {
    urlList = matches.map((m) => m.replace(/<\/?loc>/g, ''));
  }
}

const payload = JSON.stringify({
  host,
  key,
  keyLocation,
  urlList,
});

const req = https.request(
  'https://api.indexnow.org/indexnow',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
    },
  },
  (res) => {
    console.log(`[IndexNow] Submission status: ${res.statusCode} ${res.statusMessage}`);
    res.on('data', (d) => process.stdout.write(d));
  }
);

req.on('error', (e) => {
  console.error(`[IndexNow] Submission error: ${e.message}`);
});

req.write(payload);
req.end();
console.log(`[IndexNow] Submitting ${urlList.length} URLs to Bing & IndexNow engines...`);
