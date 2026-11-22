import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = 'https://flynode.blog';
const distPath = path.join(__dirname, '../dist');

if (!fs.existsSync(distPath)) {
  console.log('Dist folder not found, skipping sitemap post-generation.');
  process.exit(0);
}

// Recursively scan html files in dist, strictly excluding /go/
function getHtmlFiles(dir, baseDir = dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file === 'go') continue; // Exclude redirect shortlinks
      results = results.concat(getHtmlFiles(fullPath, baseDir));
    } else if (file.endsWith('.html')) {
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
      results.push(relPath);
    }
  }
  return results;
}

const htmlFiles = getHtmlFiles(distPath);
const now = new Date().toISOString();

const urls = htmlFiles.map((file) => {
  let cleanPath = file;
  if (cleanPath === 'index.html') {
    cleanPath = '';
  } else if (cleanPath.endsWith('/index.html')) {
    cleanPath = cleanPath.replace(/\/index\.html$/, '/');
  } else if (cleanPath.endsWith('.html')) {
    cleanPath = cleanPath.replace(/\.html$/, '');
  }

  const loc = `${baseUrl}/${cleanPath}`;
  const priority =
    loc === `${baseUrl}/`
      ? '1.0'
      : loc.includes('/u1s1-review')
      ? '0.95'
      : loc.includes('/proxy-guide') || loc.includes('/cross-border') || loc.includes('/airports')
      ? '0.9'
      : '0.8';

  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${priority}</priority>
  </url>`;
});

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

fs.writeFileSync(path.join(distPath, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(distPath, 'sitemap-index.xml'), sitemapXml, 'utf8');
console.log(`[SEO] Successfully generated sitemap.xml & sitemap-index.xml with ${urls.length} URLs (excluded /go/ redirect pages).`);
