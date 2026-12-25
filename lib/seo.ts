import type { Metadata } from 'next';
import seoConfig from '@/seo.config.json';

/**
 * 站点 SEO 的唯一事实来源。
 * 生产域名、页面 URL 构造、Metadata 与站长平台验证配置都在这里维护，
 * sitemap / robots / Metadata / JSON-LD / 构建校验脚本复用同一套规则。
 */

/** 正式站点地址，不带尾斜杠。所有生产 URL 均以此为准 */
export const SITE_URL = seoConfig.siteUrl.replace(/\/+$/, '');
export const SITE_HOST = new URL(SITE_URL).host;

export const SITE_NAME = 'Talkify';
/** 站点名称：用于文档页标题后缀与 og:site_name，保持简短稳定 */
export const SITE_TITLE = 'Talkify 用户手册';
export const SITE_TAGLINE = '把大模型声音装进你的阅读软件';

/**
 * 核心主题关键词：覆盖「安卓 / Android / TTS / 朗读」。
 * 不输出到 meta keywords（主流搜索引擎已忽略该标签），
 * 而是自然融入首页 title、meta description 与 Schema.org JSON-LD 的 keywords 字段。
 */
export const SITE_KEYWORDS = [
  '安卓TTS',
  '安卓朗读',
  'Android TTS',
  'TTS引擎',
  '文字转语音',
  '语音朗读',
  '离线朗读',
  '语音合成',
  '阅读软件朗读',
];

/** 首页专用 <title>：直接覆盖模板，避免站点级 template 再追加后缀导致重复啰嗦 */
export const HOME_META_TITLE = 'Talkify：安卓（Android）TTS 朗读引擎与用户手册';
export const SITE_DESCRIPTION =
  'Talkify 是免费开源的安卓（Android）TTS 语音朗读引擎，支持文字转语音、本地离线模型与 10 家云端音色，可设为系统引擎配合各类阅读软件进行分角色朗读。';

/** IndexNow 验证密钥（公开信息，同步发布于 /<key>.txt） */
export const INDEXNOW_KEY = seoConfig.indexNowKey;

/** 与 next.config.mjs 的 trailingSlash 保持一致：页面规范地址统一带尾斜杠 */
const PAGE_TRAILING_SLASH = true;

function normalizePath(path: string): string {
  return path
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join('/');
}

/**
 * 页面的规范绝对地址（统一尾斜杠，丢弃片段标识，保留查询串）。
 * 用于 canonical、sitemap、Open Graph url 与 JSON-LD。
 */
export function pageUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;

  const match = path.match(/^([^?#]*)([?#].*)?$/);
  const pathname = normalizePath(match?.[1] ?? '/');
  const suffix = (match?.[2] ?? '').replace(/#.*$/, '');

  if (!pathname) return `${SITE_URL}/${suffix}`;
  return `${SITE_URL}/${pathname}${PAGE_TRAILING_SLASH ? '/' : ''}${suffix}`;
}

/**
 * 静态文件（资源、sitemap.xml、robots.txt、验证文件、OG 图片）的绝对地址。
 * 不追加尾斜杠，保留原始路径中的扩展名。
 */
export function fileUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join('/');
  return normalized ? `${SITE_URL}/${normalized}` : `${SITE_URL}/`;
}

/** 把站内相对地址（如 /og/docs/xxx/image.png）转成绝对 URL */
export function toAbsoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, `${SITE_URL}/`).href;
}

/**
 * 站长平台所有权验证标签，由维护者通过构建环境变量注入：
 * - SEO_GOOGLE_SITE_VERIFICATION -> google-site-verification
 * - SEO_BING_SITE_VERIFICATION   -> msvalidate.01
 * - SEO_BAIDU_SITE_VERIFICATION  -> baidu-site-verification
 * 未提供时不输出空标签；验证文件可直接放入 public/ 随站点发布。
 */
export function getSiteVerification(): Metadata['verification'] | undefined {
  const google = process.env.SEO_GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.SEO_BING_SITE_VERIFICATION?.trim();
  const baidu = process.env.SEO_BAIDU_SITE_VERIFICATION?.trim();

  const other: Record<string, string> = {};
  if (bing) other['msvalidate.01'] = bing;
  if (baidu) other['baidu-site-verification'] = baidu;

  const verification: NonNullable<Metadata['verification']> = {};
  if (google) verification.google = google;
  if (Object.keys(other).length > 0) verification.other = other;

  return Object.keys(verification).length > 0 ? verification : undefined;
}

/** 首页分享预览图（静态资源 public/og/home.png，1200×630） */
export const HOME_OG_IMAGE = {
  url: fileUrl('/og/home.png'),
  width: 1200,
  height: 630,
  alt: `${SITE_TITLE} · ${SITE_TAGLINE}`,
};

/** 根布局的站点级 Metadata（文档页在此基础上覆写页面级字段） */
export function buildRootMetadata(): Metadata {
  const verification = getSiteVerification();

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_TITLE} · ${SITE_TAGLINE}`,
      template: `%s · ${SITE_TITLE}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    authors: [{ name: 'LonePheasantWarrior', url: 'https://github.com/LonePheasantWarrior/TalkifyTTS' }],
    creator: 'LonePheasantWarrior',
    publisher: 'LonePheasantWarrior',
    ...(verification ? { verification } : {}),
    openGraph: {
      type: 'website',
      locale: 'zh_CN',
      siteName: SITE_TITLE,
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [HOME_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [HOME_OG_IMAGE.url],
    },
  };
}

/** 首页 Metadata：定制关键词友好的 title/description，显式声明 canonical、og:url 与分享预览图 */
export function buildHomeMetadata(): Metadata {
  const url = pageUrl('/');
  return {
    title: { absolute: HOME_META_TITLE },
    description: SITE_DESCRIPTION,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'zh_CN',
      siteName: SITE_TITLE,
      title: HOME_META_TITLE,
      description: SITE_DESCRIPTION,
      url,
      images: [HOME_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: HOME_META_TITLE,
      description: SITE_DESCRIPTION,
      images: [HOME_OG_IMAGE.url],
    },
  };
}

export interface DocMetadataInput {
  /** 站内路径，如 /docs/start/install */
  path: string;
  title: string;
  description: string;
  /** 该文档的 OG 图地址（站内路径或绝对 URL） */
  image: string;
  /** 旧地址/迁移说明页等不应被索引的页面 */
  noindex?: boolean;
  lastModified?: Date;
}

/** 文档页 Metadata：独立标题、描述、self-referencing canonical 与完整分享卡片字段 */
export function buildDocMetadata(input: DocMetadataInput): Metadata {
  const url = pageUrl(input.path);
  const image = toAbsoluteUrl(input.image);
  const publishedOrModified = input.lastModified;

  return {
    title: input.title,
    description: input.description,
    ...(input.noindex
      ? { robots: { index: false, follow: true } }
      : { alternates: { canonical: url } }),
    openGraph: {
      type: 'article',
      locale: 'zh_CN',
      siteName: SITE_TITLE,
      title: input.title,
      description: input.description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
      ...(publishedOrModified ? { modifiedTime: publishedOrModified.toISOString() } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image],
    },
  };
}
