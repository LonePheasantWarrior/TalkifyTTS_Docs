import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  SITE_TITLE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  fileUrl,
  pageUrl,
} from './seo';
import { giteeUrl, githubUrl } from './shared';

/**
 * Schema.org JSON-LD 构造器。
 * 仅描述页面上真实存在的信息，不补造评分、评论等不存在的字段。
 */

type JsonLdObject = Record<string, unknown>;

const CONTEXT = 'https://schema.org';

/** 安全序列化：转义 `<` 防止文档内容提前闭合 script 标签 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

const organization: JsonLdObject = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: pageUrl('/'),
  logo: {
    '@type': 'ImageObject',
    url: fileUrl('/icon.png'),
  },
  sameAs: [githubUrl, giteeUrl],
};

const websiteRef: JsonLdObject = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: pageUrl('/'),
};

export function websiteJsonLd(): JsonLdObject {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: ['TalkifyTTS', SITE_TITLE, 'Talkify 安卓TTS'],
    url: pageUrl('/'),
    description: SITE_DESCRIPTION,
    keywords: SITE_KEYWORDS.join(', '),
    inLanguage: 'zh-CN',
    publisher: organization,
  };
}

export function softwareApplicationJsonLd(options: { version?: string | null } = {}): JsonLdObject {
  return {
    '@context': CONTEXT,
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#software`,
    name: SITE_NAME,
    alternateName: ['TalkifyTTS', 'Talkify 安卓朗读', 'Talkify 安卓TTS'],
    description: `${SITE_NAME} 是免费开源的安卓（Android）系统级 TTS 语音朗读引擎：${SITE_TAGLINE}。支持文字转语音、本地离线模型与 10 家云端语音服务，配合阅读软件实现沉浸式分角色朗读。`,
    keywords: ['安卓', 'Android', 'TTS', '朗读', ...SITE_KEYWORDS].join(', '),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Android 7.0+',
    url: pageUrl('/'),
    downloadUrl: `${githubUrl}/releases/latest`,
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
    },
    image: fileUrl('/icon.png'),
    ...(options.version ? { softwareVersion: options.version } : {}),
    sameAs: [githubUrl, giteeUrl],
    publisher: organization,
  };
}

export interface TechArticleInput {
  path: string;
  title: string;
  description: string;
  image: string;
  modified?: Date;
}

export function techArticleJsonLd(input: TechArticleInput): JsonLdObject {
  const url = pageUrl(input.path);

  return {
    '@context': CONTEXT,
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'zh-CN',
    isPartOf: websiteRef,
    image: input.image,
    author: organization,
    publisher: organization,
    ...(input.modified ? { dateModified: input.modified.toISOString() } : {}),
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdObject {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
