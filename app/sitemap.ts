import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { isShallowGitClone } from '@/lib/git';
import { pageUrl } from '@/lib/seo';

export const dynamic = 'force-static';

/**
 * 站点地图由实际公开页面生成：
 * - 首页 + 所有未标记 noindex 的文档页
 * - URL 与 canonical 完全一致（带尾斜杠，避免 301）
 * - lastmod 仅来自完整 git 历史的真实提交时间，浅克隆时省略
 * - 不输出已被搜索引擎忽略的 priority / changefreq
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const includeLastModified = !isShallowGitClone();

  const home: MetadataRoute.Sitemap[number] = { url: pageUrl('/') };

  const docs = source
    .getPages()
    .filter((page) => !page.data.noindex)
    .map((page) => {
      const entry: MetadataRoute.Sitemap[number] = { url: pageUrl(page.url) };
      const lastModified = page.data.lastModified;
      if (includeLastModified && lastModified) entry.lastModified = lastModified;
      return entry;
    });

  return [home, ...docs];
}
