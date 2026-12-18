import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';

const SITE_URL = 'https://talkify.private-cloud.site';

// 旧地址 /docs/features/local 仅作跳转说明，不进入站点地图
const EXCLUDED = new Set(['/docs/features/local']);

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = source
    .getPages()
    .filter((page) => !EXCLUDED.has(page.url))
    .map((page) => ({
      url: `${SITE_URL}${page.url}`,
      changeFrequency: 'weekly' as const,
      priority: page.url === '/docs' ? 0.8 : 0.6,
    }));

  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: 'daily',
      priority: 1,
    },
    ...docs,
  ];
}
