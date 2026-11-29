import fs from 'fs';
import path from 'path';

const ROOT = 'D:/honlong博客1/flynode.blog/dist';

function parseHtml(content) {
  const d = {
    title: [],
    h1: [],
    description: [],
    canonical: [],
    lang: [],
    img_no_alt: [],
    links: [],
    jsonld: []
  };

  const titleMatch = content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) d.title.push(titleMatch[1].trim());

  const h1Matches = [...content.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  h1Matches.forEach(m => d.h1.push(m[1].replace(/<[^>]+>/g, '').trim()));

  const descMatch = content.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
                    content.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  if (descMatch) d.description.push(descMatch[1]);

  const canMatch = content.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i) ||
                   content.match(/<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i);
  if (canMatch) d.canonical.push(canMatch[1]);

  const langMatch = content.match(/<html[^>]*lang=["']([^"']*)["']/i);
  if (langMatch) d.lang.push(langMatch[1]);

  const imgMatches = [...content.matchAll(/<img([^>]*)>/gi)];
  imgMatches.forEach(m => {
    if (!/alt=["'][^"']*["']/i.test(m[1])) {
      const srcMatch = m[1].match(/src=["']([^"']*)["']/i);
      d.img_no_alt.push(srcMatch ? srcMatch[1] : 'unknown');
    }
  });

  const aMatches = [...content.matchAll(/<a[^>]*href=["']([^"']*)["']/gi)];
  aMatches.forEach(m => d.links.push(m[1]));

  const jsonMatches = [...content.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>/gi)];
  if (jsonMatches.length > 0) d.jsonld.push(jsonMatches.length);

  return d;
}

function getAllHtmlFiles(dir, baseDir = dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getAllHtmlFiles(fullPath, baseDir));
    } else if (file.endsWith('.html')) {
      const rel = '/' + path.relative(baseDir, fullPath).replace(/\\/g, '/');
      results.push({ rel, fullPath });
    }
  }
  return results;
}

const htmlFiles = getAllHtmlFiles(ROOT);
const pages = {};
htmlFiles.forEach(({ rel, fullPath }) => {
  pages[rel] = parseHtml(fs.readFileSync(fullPath, 'utf8'));
});

function normalizeUrl(u) {
  let clean = u.split('#')[0].split('?')[0];
  if (clean.endsWith('/index.html')) clean = clean.slice(0, -11);
  if (clean.endsWith('.html')) clean = clean.slice(0, -5);
  clean = clean.replace(/\/+$/, '');
  return clean || '/';
}

const sitemap = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '';

const issues = {};
const titles = {};
const inbound = {};

// Record inbound links
for (const [rel, d] of Object.entries(pages)) {
  for (const h of d.links) {
    if (/^(https?:|mailto:|tel:|#|javascript:)/i.test(h)) continue;
    let target = h.split('#')[0].split('?')[0];
    if (!target.startsWith('/')) {
      target = path.posix.normpath(path.posix.join(path.posix.dirname(rel), target));
    }
    const norm = normalizeUrl(target);
    inbound[norm] = (inbound[norm] || 0) + 1;
  }
}

for (const [rel, d] of Object.entries(pages)) {
  if (rel.startsWith('/go/')) continue; // Skip redirect proxy routes
  issues[rel] = [];

  const t = d.title[0] || '';
  if (!t) issues[rel].push('缺少 title');
  if (!titles[t]) titles[t] = [];
  titles[t].push(rel);

  if (!d.description.length || !d.description[0]) issues[rel].push('缺少 meta description');
  if (d.h1.length !== 1) issues[rel].push(`H1 数量为 ${d.h1.length}（应为 1）`);
  if (!d.canonical.length) issues[rel].push('缺少 canonical');
  if (!d.lang.length || !d.lang[0]) issues[rel].push('html 缺少 lang 属性');
  if (!d.jsonld.length) issues[rel].push('没有结构化数据 (JSON-LD)');
  if (d.img_no_alt.length > 0) issues[rel].push(`${d.img_no_alt.length} 张图片缺少 alt`);

  const normRel = normalizeUrl(rel);
  if (normRel !== '/' && !rel.includes('404') && (!inbound[normRel] || inbound[normRel] === 0)) {
    issues[rel].push('孤立页面（没有任何内部链接指向它）');
  }
}

for (const [t, rels] of Object.entries(titles)) {
  if (t && rels.length > 1) {
    rels.forEach(r => issues[r].push(`title 与其他页面重复: ${JSON.stringify(rels)}`));
  }
}

// Clean up empty issues
for (const k of Object.keys(issues)) {
  if (issues[k].length === 0) delete issues[k];
}

const report = {
  content_pages_scanned: Object.keys(pages).filter(p => !p.startsWith('/go/')).length,
  total_pages_scanned: Object.keys(pages).length,
  has_robots_txt: fs.existsSync(path.join(ROOT, 'robots.txt')),
  has_sitemap_xml: Boolean(sitemap),
  has_llms_txt: fs.existsSync(path.join('D:/honlong博客1/flynode.blog/public', 'llms.txt')),
  has_404_page: fs.existsSync(path.join(ROOT, '404.html')) || fs.existsSync(path.join(ROOT, '404/index.html')),
  inbound_distribution: inbound,
  issues
};

console.log(JSON.stringify(report, null, 2));
