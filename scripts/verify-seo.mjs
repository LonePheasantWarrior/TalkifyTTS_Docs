#!/usr/bin/env node
/**
 * 构建后 SEO 产物校验 + 发布清单生成。
 *
 * 独立于生成逻辑地读取 content/docs 与实际产物 out/：
 * 1. 预期路由（MDX 文件 + 首页） vs 实际 HTML 路由 vs sitemap 三方对照
 * 2. 校验原始 HTML（不执行 JS）中的标题、描述、canonical、robots、OG/Twitter、JSON-LD
 * 3. 校验站内链接与可抓取性（从首页按 <a href> 遍历全部应索引页面）
 * 4. 校验 robots.txt、404、CNAME、.nojekyll、IndexNow key 文件
 * 5. 生成 .seo/manifest.json（页面内容指纹 + 原始 HTML 哈希），供部署后推送脚本核对线上版本与计算差异
 *
 * 任何关键项失败以非零退出码结束，阻止发布。
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { parse as parseHtml } from 'node-html-parser';
import { XMLParser, XMLValidator } from 'fast-xml-parser';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const CONTENT_DIR = path.join(ROOT, 'content', 'docs');
const REPORT_DIR = path.join(ROOT, '.seo');

const SITE_TITLE = 'Talkify 用户手册';
const HOME_META_TITLE = 'Talkify：安卓（Android）TTS 朗读引擎与用户手册';
const HOME_CORE_TERMS = ['安卓', 'Android', 'TTS', '朗读'];
const SITE_URL = JSON.parse(fs.readFileSync(path.join(ROOT, 'seo.config.json'), 'utf8')).siteUrl.replace(/\/+$/, '');
const SITE_HOST = new URL(SITE_URL).host;
const INDEXNOW_KEY = JSON.parse(fs.readFileSync(path.join(ROOT, 'seo.config.json'), 'utf8')).indexNowKey;

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}
function warn(message) {
  warnings.push(message);
}
function check(condition, message) {
  if (!condition) fail(message);
  return condition;
}

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}
function normalizeText(text) {
  return text.replace(/\s+/g, ' ').trim();
}
function pageUrl(route) {
  return route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
}
function fileUrl(rel) {
  return `${SITE_URL}/${rel.replace(/^\/+/, '')}`;
}
function routeToHtmlFile(route) {
  return route === '/' ? path.join(OUT_DIR, 'index.html') : path.join(OUT_DIR, route, 'index.html');
}
function urlToOutRelative(url) {
  if (!url.startsWith(`${SITE_URL}/`)) return null;
  const { pathname } = new URL(url);
  if (pathname.endsWith('/')) return path.join(pathname.slice(1), 'index.html');
  return pathname.slice(1);
}

/** 极简 frontmatter 解析：仅取本工程使用的标量字段 */
function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!item) continue;
    let value = item[2].trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    data[item[1]] = value === 'true' ? true : value === 'false' ? false : value;
  }
  return data;
}

function collectMdxFiles(dir, base = '') {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...collectMdxFiles(path.join(dir, entry.name), rel));
    } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
      files.push(rel);
    }
  }
  return files.sort();
}

/** content/docs 相对路径 -> 站内规范化路由（与 Fumadocs 文档路由一致，带尾斜杠） */
function routeForMdx(rel) {
  const noExt = rel.replace(/\.mdx$/, '');
  let slug = noExt === 'index' ? '' : noExt.replace(/\/index$/, '');
  return slug ? `/docs/${slug}/` : '/docs/';
}

// ---------- 1. 预期路由集合（独立于 sitemap / 构建产物） ----------
const expectedPages = new Map();
expectedPages.set('/', {
  route: '/',
  indexable: true,
  kind: 'home',
});

for (const rel of collectMdxFiles(CONTENT_DIR)) {
  const route = routeForMdx(rel);
  const source = fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8');
  const data = parseFrontmatter(source);
  if (!data.title || typeof data.title !== 'string') fail(`content/docs/${rel} 缺少 title`);
  if (!data.description || typeof data.description !== 'string') {
    fail(`content/docs/${rel} 缺少 description（每篇文档必须有独立摘要）`);
  }
  if (expectedPages.has(route)) fail(`content/docs/${rel} 路由重复：${route}`);
  expectedPages.set(route, {
    route,
    indexable: data.noindex !== true,
    kind: 'docs',
    file: rel,
    title: data.title,
    description: data.description,
  });
}

// ---------- 2. 实际 HTML 产物 ----------
const FRAMEWORK_HTML = new Set(['404.html', '404/index.html', '_not-found/index.html']);
function collectHtmlIndexes(dir, base = '') {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      found.push(...collectHtmlIndexes(path.join(dir, entry.name), rel));
    } else if (entry.name === 'index.html' && !FRAMEWORK_HTML.has(rel)) {
      found.push(rel);
    }
  }
  return found;
}

const actualRoutes = new Set();
for (const rel of collectHtmlIndexes(OUT_DIR)) {
  if (rel === 'index.html') actualRoutes.add('/');
  else actualRoutes.add(`/${rel.slice(0, -'index.html'.length)}`);
}

for (const route of expectedPages.keys()) {
  if (!actualRoutes.has(route)) fail(`缺少页面 HTML 产物：${route}（期望 ${path.relative(ROOT, routeToHtmlFile(route))}）`);
}
for (const route of actualRoutes) {
  if (!expectedPages.has(route)) fail(`存在未纳入预期路由表的页面 HTML：${route}`);
}

// ---------- 3. 逐页校验 ----------
const parsedPages = new Map();

function parseJsonLd(html) {
  const items = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const raw = match[1];
    try {
      const data = JSON.parse(raw);
      const list = Array.isArray(data) ? data : [data];
      for (const item of list) items.push(item);
    } catch (error) {
      fail(`JSON-LD 无法解析：${error.message}`);
    }
    if (raw.includes('<')) fail('JSON-LD 文本未转义 `<`，存在提前闭合 script 的风险');
  }
  return items;
}

function collectLdUrls(value, urls = []) {
  if (typeof value === 'string') {
    if (value.startsWith('http://') || value.startsWith('https://')) urls.push(value);
    return urls;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectLdUrls(item, urls);
    return urls;
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'sameAs') continue; // 外站资料链接，不在本站产物内
      collectLdUrls(item, urls);
    }
  }
  return urls;
}

function pngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function verifyImageMeta(meta, pageLabel, kind) {
  const url = meta['og:image'];
  if (!check(Boolean(url) && /^https?:\/\//.test(url), `${pageLabel} 缺少绝对地址的 og:image`)) return;
  const rel = urlToOutRelative(url);
  if (!check(Boolean(rel), `${pageLabel} og:image 不是本站正式域名地址：${url}`)) return;
  const filePath = path.join(OUT_DIR, rel);
  if (!check(fs.existsSync(filePath), `${pageLabel} og:image 指向的文件不存在：${rel}`)) return;

  const dims = pngDimensions(filePath);
  check(Boolean(dims), `${pageLabel} og:image 不是有效 PNG：${rel}`);
  if (dims) {
    if (meta['og:image:width']) {
      check(Number(meta['og:image:width']) === dims.width, `${pageLabel} og:image:width=${meta['og:image:width']} 与实际宽度 ${dims.width} 不一致`);
    }
    if (meta['og:image:height']) {
      check(Number(meta['og:image:height']) === dims.height, `${pageLabel} og:image:height=${meta['og:image:height']} 与实际高度 ${dims.height} 不一致`);
    }
  }

  check(meta['twitter:card'] === 'summary_large_image', `${pageLabel} twitter:card 应为 summary_large_image`);
  check(Boolean(meta['twitter:image']) && meta['twitter:image'] === url, `${pageLabel} twitter:image 应与 og:image 一致`);
}

const titleMap = new Map();
const descriptionMap = new Map();
const htmlSet = new Set(['/']);
const linkGraph = new Map();

for (const [route, expected] of expectedPages) {
  const filePath = routeToHtmlFile(route);
  if (!fs.existsSync(filePath)) continue;

  const html = fs.readFileSync(filePath, 'utf8');
  const root = parseHtml(html);
  const label = route;
  const htmlLang = root.querySelector('html')?.getAttribute('lang');
  check(htmlLang === 'zh-CN', `${label} <html lang> 应为 zh-CN，实际为 ${htmlLang}`);

  const titles = root.querySelectorAll('title');
  const title = titles[0]?.textContent.trim() ?? '';
  check(titles.length === 1 && title.length > 0, `${label} 缺少唯一非空的 <title>`);
  if (expected.kind === 'docs') {
    check(title === `${expected.title} · ${SITE_TITLE}`, `${label} <title> 应为「${expected.title} · ${SITE_TITLE}」，实际为「${title}」`);
  } else {
    check(title === HOME_META_TITLE, `${label} 首页标题应为「${HOME_META_TITLE}」，实际为「${title}」`);
    for (const term of HOME_CORE_TERMS) {
      check(title.includes(term), `${label} 首页 <title> 缺少核心关键词「${term}」`);
    }
  }

  const metas = new Map();
  const metaValues = new Map();
  for (const meta of root.querySelectorAll('meta')) {
    const key = meta.getAttribute('property') || meta.getAttribute('name');
    if (!key) continue;
    const content = meta.getAttribute('content') ?? '';
    if (!metaValues.has(key)) metaValues.set(key, []);
    metaValues.get(key).push(content);
    if (!metas.has(key)) metas.set(key, content);
  }

  const descList = metaValues.get('description') ?? [];
  const description = (descList[0] ?? '').trim();
  check(descList.length === 1 && description.length >= 8, `${label} 缺少唯一的 meta description`);
  if (expected.kind === 'docs') {
    check(description === expected.description, `${label} meta description 应与 frontmatter 一致`);
  } else {
    for (const term of HOME_CORE_TERMS) {
      check(description.includes(term), `${label} 首页 meta description 缺少核心关键词「${term}」`);
    }
  }
  if (!metas.has('keywords')) {
    // 符合预期：不使用 meta keywords
  } else {
    fail(`${label} 不应输出 meta keywords`);
  }

  // 唯一性（可索引页面）
  if (expected.indexable) {
    if (titleMap.has(title)) fail(`${label} 标题与 ${titleMap.get(title)} 重复：${title}`);
    titleMap.set(title, label);
    if (descriptionMap.has(description)) fail(`${label} 描述与 ${descriptionMap.get(description)} 重复：${description}`);
    descriptionMap.set(description, label);
  }

  // canonical 与 robots
  const canonicals = root.querySelectorAll('link[rel="canonical"]');
  const robotsValues = (metaValues.get('robots') ?? []).join(',').toLowerCase();
  if (expected.indexable) {
    const expectedCanonical = pageUrl(route);
    check(canonicals.length === 1, `${label} 应有且仅有一个 canonical，实际 ${canonicals.length} 个`);
    const canonical = canonicals[0]?.getAttribute('href') ?? '';
    check(canonical === expectedCanonical, `${label} canonical 应为自引用绝对地址 ${expectedCanonical}，实际为 ${canonical}`);
    check(!robotsValues.includes('noindex'), `${label} 意外包含 noindex`);
  } else {
    check(canonicals.length === 0, `${label} 为 noindex 页面，不应输出 canonical`);
    check(robotsValues.includes('noindex'), `${label} 应输出 robots noindex`);
  }

  // 标题层级与可读正文
  const h1s = root.querySelectorAll('h1');
  check(h1s.length === 1, `${label} 应有且仅有一个 <h1>，实际 ${h1s.length} 个`);
  const primaryEl = root.querySelector('article') ?? root.querySelector('main');
  let contentText = '';
  if (primaryEl) {
    const clone = primaryEl.clone();
    clone.querySelectorAll('script, style, noscript, template').forEach((node) => node.remove());
    contentText = normalizeText(clone.textContent);
  }
  check(contentText.length >= 100, `${label} 主要正文在静态 HTML 中过短（${contentText.length} 字符）`);

  // 图片 alt（内容区非装饰图片）
  for (const img of root.querySelectorAll('article img, main img')) {
    check(Boolean(img.getAttribute('alt')?.trim()), `${label} 内容区图片缺少 alt`);
  }

  // Open Graph / Twitter Card
  if (expected.indexable) {
    check(Boolean(metas.get('og:title')), `${label} 缺少 og:title`);
    check(Boolean(metas.get('og:description')), `${label} 缺少 og:description`);
    check(metas.get('og:url') === pageUrl(route), `${label} og:url 应为 ${pageUrl(route)}，实际为 ${metas.get('og:url')}`);
    check(metas.get('og:site_name') === SITE_TITLE, `${label} 缺少 og:site_name`);
    check(metas.get('og:locale') === 'zh_CN', `${label} 缺少 og:locale=zh_CN`);
    check(Boolean(metas.get('og:type')), `${label} 缺少 og:type`);
    check(metas.get('twitter:card') === 'summary_large_image', `${label} twitter:card 应为 summary_large_image`);
    check(Boolean(metas.get('twitter:title')) && Boolean(metas.get('twitter:description')), `${label} 缺少 twitter 标题或描述`);

    const metaObj = Object.fromEntries([...metaValues.entries()].map(([k, v]) => [k, v[0]]));
    verifyImageMeta(metaObj, label, expected.kind);
  } else {
    // noindex 页也应有 og 基础信息，便于链接分享；但不得被索引
    check(Boolean(metas.get('og:title')), `${label} 缺少 og:title`);
  }

  // JSON-LD
  const ldItems = parseJsonLd(html);
  const ldTypes = ldItems.map((item) => item['@type']);
  if (expected.kind === 'home') {
    check(ldTypes.includes('WebSite'), '首页缺少 WebSite JSON-LD');
    check(ldTypes.includes('SoftwareApplication'), '首页缺少 SoftwareApplication JSON-LD');
    for (const type of ['WebSite', 'SoftwareApplication']) {
      const node = ldItems.find((item) => item['@type'] === type);
      const keywords = typeof node?.keywords === 'string' ? node.keywords : '';
      for (const term of HOME_CORE_TERMS) {
        check(keywords.includes(term), `首页 ${type} JSON-LD keywords 缺少核心关键词「${term}」`);
      }
    }
  }
  if (expected.kind === 'docs' && expected.indexable) {
    check(ldTypes.includes('TechArticle'), `${label} 缺少 TechArticle JSON-LD`);
    check(ldTypes.includes('BreadcrumbList'), `${label} 缺少 BreadcrumbList JSON-LD`);
  }
  if (!expected.indexable) {
    check(ldItems.length === 0, `${label} 为 noindex 页面，不应输出结构化数据`);
  }
  for (const item of ldItems) {
    check(item['@context'] === 'https://schema.org', `${label} JSON-LD @context 应为 https://schema.org`);
    for (const url of collectLdUrls(item)) {
      if (!url.startsWith(`${SITE_URL}/`)) continue;
      const clean = url.split('#')[0];
      if (clean.endsWith('/')) {
        check(expectedPages.has(new URL(clean).pathname), `${label} JSON-LD 引用了不存在的页面 URL：${clean}`);
      } else {
        const rel = urlToOutRelative(clean);
        check(Boolean(rel) && fs.existsSync(path.join(OUT_DIR, rel)), `${label} JSON-LD 引用了不存在的资源：${clean}`);
      }
    }
  }
  const article = ldItems.find((item) => item['@type'] === 'TechArticle');
  if (article) {
    check(article.url === pageUrl(route), `${label} TechArticle.url 与 canonical 不一致`);
    check(article.headline === title.replace(` · ${SITE_TITLE}`, ''), `${label} TechArticle.headline 与页面标题不一致`);
    if (article.dateModified) {
      const t = Date.parse(article.dateModified);
      check(!Number.isNaN(t) && t <= Date.now() + 24 * 3600 * 1000, `${label} TechArticle.dateModified 非法或位于未来`);
    }
  }
  const breadcrumb = ldItems.find((item) => item['@type'] === 'BreadcrumbList');
  if (breadcrumb) {
    const items = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : [];
    check(items.length >= 2, `${label} BreadcrumbList 至少应包含首页与当前页面`);
    items.forEach((item, index) => {
      check(item.position === index + 1, `${label} BreadcrumbList position 应连续递增`);
      check(Boolean(item.name) && typeof item.item === 'string', `${label} BreadcrumbList 项缺少 name 或 item`);
      if (typeof item.item === 'string') {
        const clean = item.item.split('#')[0];
        check(clean.startsWith(`${SITE_URL}/`) && expectedPages.has(new URL(clean).pathname), `${label} BreadcrumbList 项 URL 非法：${item.item}`);
      }
    });
    check(items.at(-1)?.item === pageUrl(route), `${label} BreadcrumbList 最后一项应为当前页面`);
    check(items[0]?.item === pageUrl('/'), `${label} BreadcrumbList 第一项应为首页`);
  }

  // 站内链接
  const links = new Set();
  for (const a of root.querySelectorAll('a[href]')) {
    const rawHref = a.getAttribute('href') ?? '';
    if (!rawHref.startsWith('/') || rawHref.startsWith('//')) continue;
    const clean = rawHref.split('#')[0].split('?')[0];
    if (!clean) continue;
    const decoded = decodeURIComponent(clean);
    if (/\.[a-zA-Z0-9]{2,5}$/.test(decoded)) {
      const rel = decoded.slice(1);
      check(fs.existsSync(path.join(OUT_DIR, rel)), `${label} 站内静态资源链接失效：${rawHref}`);
      continue;
    }
    const normalized = decoded.endsWith('/') ? decoded : `${decoded}/`;
    check(expectedPages.has(normalized), `${label} 站内页面链接失效：${rawHref}`);
    if (expectedPages.has(normalized)) links.add(normalized);
  }
  linkGraph.set(route, links);

  // 内容指纹：标题、描述、canonical 与静态正文文本（不含构建 hash / 时间戳）
  const fingerprint = sha256(
    JSON.stringify({
      title,
      description,
      canonical: canonicals[0]?.getAttribute('href') ?? null,
      content: contentText,
      jsonLd: ldItems,
    }),
  );

  parsedPages.set(route, {
    route,
    url: pageUrl(route),
    indexable: expected.indexable,
    canonical: canonicals[0]?.getAttribute('href') ?? null,
    title,
    description,
    fingerprint,
    htmlSha256: sha256(Buffer.from(html, 'utf8')),
  });

  if (expected.indexable) htmlSet.add(route);
}

// 可抓取性：从首页沿静态 <a href> 遍历全部应索引页面
const reachable = new Set();
const queue = ['/'];
while (queue.length > 0) {
  const current = queue.shift();
  if (reachable.has(current)) continue;
  reachable.add(current);
  for (const next of linkGraph.get(current) ?? []) {
    if (!reachable.has(next) && expectedPages.get(next)?.indexable) queue.push(next);
  }
}
for (const [route, expected] of expectedPages) {
  if (expected.indexable && !reachable.has(route)) {
    fail(`可索引页面无法从首页通过静态 <a href> 到达：${route}`);
  }
}

// ---------- 4. sitemap.xml ----------
const sitemapPath = path.join(OUT_DIR, 'sitemap.xml');
let sitemapSha256 = '';
if (check(fs.existsSync(sitemapPath), '缺少 out/sitemap.xml')) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  sitemapSha256 = sha256(Buffer.from(sitemapXml, 'utf8'));
  check(XMLValidator.validate(sitemapXml) === true, 'sitemap.xml 不是合法 XML');
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    parseTagValue: false,
    trimValues: true,
  });
  const parsed = parser.parse(sitemapXml);
  const urlset = parsed.urlset;
  check(Boolean(urlset), 'sitemap.xml 根元素应为 urlset');
  if (urlset) {
    check(urlset['@_xmlns'] === 'http://www.sitemaps.org/schemas/sitemap/0.9', 'sitemap.xml 缺少标准命名空间');
    const entries = Array.isArray(urlset.url) ? urlset.url : urlset.url ? [urlset.url] : [];
    const locs = [];
    for (const entry of entries) {
      check(typeof entry.loc === 'string' && entry.loc.startsWith('https://'), 'sitemap 条目的 loc 必须是绝对地址');
      if (typeof entry.loc !== 'string') continue;
      check(!/^https?:\/\/(www\.)?talkify\.private-cloud\.site\/[^/]*$/.test(entry.loc) || entry.loc === `${SITE_URL}/`, `sitemap 存在非规范地址：${entry.loc}`);
      check(entry.loc.startsWith(`${SITE_URL}/`), `sitemap 地址不属于正式域名：${entry.loc}`);
      check(entry.loc.endsWith('/'), `sitemap 页面地址缺少尾斜杠（会 301 跳转）：${entry.loc}`);
      check(!entry.priority && !entry.changefreq, `sitemap 不应输出 priority/changefreq：${entry.loc}`);
      if (entry.lastmod) {
        check(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(entry.lastmod), `sitemap lastmod 不是带时区的合法时间：${entry.loc} ${entry.lastmod}`);
        const time = Date.parse(entry.lastmod);
        check(!Number.isNaN(time) && time <= Date.now() + 24 * 3600 * 1000, `sitemap lastmod 非法或位于未来：${entry.loc} ${entry.lastmod}`);
      }
      locs.push(entry.loc);
    }
    const uniqueLocs = new Set(locs);
    check(uniqueLocs.size === locs.length, 'sitemap 存在重复 URL');
    const expectedLocs = new Set(
      [...expectedPages.values()].filter((page) => page.indexable).map((page) => pageUrl(page.route)),
    );
    for (const loc of expectedLocs) {
      if (!uniqueLocs.has(loc)) fail(`sitemap 缺少应索引页面：${loc}`);
    }
    for (const loc of uniqueLocs) {
      if (!expectedLocs.has(loc)) fail(`sitemap 包含不应收录的地址：${loc}`);
    }
    console.log(`sitemap: ${locs.length} 个 URL 全部与可索引页面一致`);
  }
}

// ---------- 5. robots.txt ----------
const robotsPath = path.join(OUT_DIR, 'robots.txt');
let robotsSha256 = '';
if (check(fs.existsSync(robotsPath), '缺少 out/robots.txt')) {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  robotsSha256 = sha256(Buffer.from(robotsTxt, 'utf8'));
  const lines = robotsTxt.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  const groups = [];
  let current = null;
  for (const line of lines) {
    const match = line.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, value] = match;
    if (key.toLowerCase() === 'user-agent') {
      current = { agents: [], rules: [] };
      groups.push(current);
      current.agents.push(value);
    } else if (current && ['allow', 'disallow'].includes(key.toLowerCase())) {
      current.rules.push({ type: key.toLowerCase(), value });
    } else if (key.toLowerCase() === 'sitemap') {
      groups.push({ sitemap: value });
    }
  }
  const wildcard = groups.find((group) => group.agents?.includes('*'));
  check(Boolean(wildcard), 'robots.txt 缺少 User-agent: * 分组');
  if (wildcard) {
    check(wildcard.rules.some((rule) => rule.type === 'allow' && rule.value === '/'), 'robots.txt 应允许抓取 /');
    check(!wildcard.rules.some((rule) => rule.type === 'disallow' && (rule.value === '/' || rule.value === '')), 'robots.txt 不应全局禁止抓取');
  }
  const sitemaps = groups.filter((group) => group.sitemap).map((group) => group.sitemap);
  check(sitemaps.length === 1 && sitemaps[0] === fileUrl('sitemap.xml'), `robots.txt 应仅声明 Sitemap: ${fileUrl('sitemap.xml')}`);
}

// ---------- 6. 404 / 部署基础文件 ----------
const notFoundPath = path.join(OUT_DIR, '404.html');
if (check(fs.existsSync(notFoundPath), '缺少真实 404.html')) {
  const notFoundHtml = fs.readFileSync(notFoundPath, 'utf8');
  const root = parseHtml(notFoundHtml);
  const robotsMeta = root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
  check(robotsMeta.toLowerCase().includes('noindex'), '404.html 应包含 robots noindex');
  check(root.querySelectorAll('link[rel="canonical"]').length === 0, '404.html 不应输出 canonical');
  check(/<h1[\s>]/i.test(notFoundHtml), '404.html 缺少 <h1>');
}

const cnamePath = path.join(OUT_DIR, 'CNAME');
if (check(fs.existsSync(cnamePath), '缺少 out/CNAME')) {
  check(fs.readFileSync(cnamePath, 'utf8').trim() === SITE_HOST, `CNAME 应与正式域名 ${SITE_HOST} 一致`);
}
check(fs.existsSync(path.join(OUT_DIR, '.nojekyll')), '缺少 out/.nojekyll（GitHub Pages 需要以保留 _next 资源）');

if (!fs.existsSync(path.join(OUT_DIR, 'llms.txt'))) warn('未找到 out/llms.txt（不影响搜索引擎收录）');

// IndexNow key 文件必须随站点发布
const keyFile = path.join(OUT_DIR, `${INDEXNOW_KEY}.txt`);
if (check(fs.existsSync(keyFile), `缺少 IndexNow 验证文件 out/${INDEXNOW_KEY}.txt`)) {
  check(fs.readFileSync(keyFile, 'utf8').trim() === INDEXNOW_KEY, 'IndexNow 验证文件内容应与 key 一致');
}

// 站长平台验证：已配置环境变量时必须出现在首页 <head>；未配置时不得输出空标签
const homeHtml = fs.readFileSync(path.join(OUT_DIR, 'index.html'), 'utf8');
const verificationEnv = [
  ['google-site-verification', process.env.SEO_GOOGLE_SITE_VERIFICATION?.trim()],
  ['msvalidate.01', process.env.SEO_BING_SITE_VERIFICATION?.trim()],
  ['baidu-site-verification', process.env.SEO_BAIDU_SITE_VERIFICATION?.trim()],
];
const homeRoot = parseHtml(homeHtml);
const homeMetas = new Map();
for (const meta of homeRoot.querySelectorAll('head meta')) {
  const name = meta.getAttribute('name');
  if (name) homeMetas.set(name, meta.getAttribute('content') ?? '');
}
for (const [name, expectedValue] of verificationEnv) {
  if (expectedValue) {
    check(homeMetas.get(name) === expectedValue, `已配置 ${name}，但首页 <head> 中未找到对应 meta 验证标签`);
  } else {
    check(!homeMetas.has(name), `未配置 ${name} 环境变量，但首页出现了该验证标签`);
  }
}

// ---------- 7. 输出发布清单 ----------
fs.mkdirSync(REPORT_DIR, { recursive: true });
const manifest = {
  version: 1,
  siteUrl: SITE_URL,
  generatedAt: new Date().toISOString(),
  files: { sitemapSha256, robotsSha256 },
  pages: [...parsedPages.values()].sort((a, b) => a.url.localeCompare(b.url)),
};
const manifestPath = path.join(REPORT_DIR, 'manifest.json');
const reportPath = path.join(REPORT_DIR, 'seo-report.json');
fs.writeFileSync(`${manifestPath}.tmp`, `${JSON.stringify(manifest, null, 2)}\n`);
fs.renameSync(`${manifestPath}.tmp`, manifestPath);
fs.writeFileSync(
  reportPath,
  `${JSON.stringify({ generatedAt: manifest.generatedAt, errors, warnings, summary: { totalPages: parsedPages.size, indexable: [...parsedPages.values()].filter((p) => p.indexable).length } }, null, 2)}\n`,
);

console.log(
  `SEO 校验完成：${parsedPages.size} 个页面（${[...parsedPages.values()].filter((p) => p.indexable).length} 个可索引），${errors.length} 个错误，${warnings.length} 个警告`,
);
for (const message of warnings) console.warn(`  [警告] ${message}`);
for (const message of errors) console.error(`  [错误] ${message}`);
console.log(`清单已写入 ${path.relative(ROOT, manifestPath)}`);

if (errors.length > 0) process.exit(1);
