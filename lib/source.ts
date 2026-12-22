import { llms, loader } from 'fumadocs-core/source';
import { docsRoute } from './shared';
import { pageUrl } from './seo';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

// 在 Fumadocs 页面 schema 上扩展 SEO 字段：
// - description 设为必填：每篇文档都必须有独立摘要，构建期即可发现遗漏
// - noindex: true 用于已迁移的旧地址说明页，不进入 sitemap、输出 robots noindex
const docsPageSchema = pageSchema.extend({
  description: z.string().trim().min(1, '文档缺少 description，请在 frontmatter 中补充'),
  noindex: z.boolean().optional(),
});

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: docsPageSchema,
    // 通过 git 历史计算每个页面的最近更新时间，用于 sitemap lastmod 与 JSON-LD
    lastModified: true,
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
  // 静态导出下每页 Markdown 的真实地址是 /llms.mdx/<path>.md，而不是 /<path>.md
  renderUrl: (item) => (item.url.endsWith('.md') ? `/llms.mdx${item.url}` : item.url),
});

type TreeNode = ReturnType<typeof source.getPageTree>['children'][number];

function findTreePath(nodes: TreeNode[], url: string): TreeNode[] | null {
  for (const node of nodes) {
    if (node.type === 'page') {
      if (node.url === url) return [node];
      continue;
    }
    if (node.type === 'folder') {
      const childPath = findTreePath(node.children, url);
      if (childPath) return [node, ...childPath];
    }
  }
  return null;
}

/**
 * 页面在侧栏树中的真实导航层级，用于 BreadcrumbList 结构化数据。
 * 层级：首页 > 用户手册 >（有独立索引页的栏目）> 当前页面。
 * 没有索引页的栏目没有可访问 URL，不进入结构化面包屑，避免编造链接。
 */
export function getPageBreadcrumbs(url: string): { name: string; url: string }[] {
  const tree = source.getPageTree();
  const rootName = typeof tree.name === 'string' ? tree.name : '用户手册';
  const crumbs: { name: string; url: string }[] = [{ name: '首页', url: pageUrl('/') }];

  if (url === docsRoute) {
    crumbs.push({ name: rootName, url: pageUrl(docsRoute) });
    return crumbs;
  }

  crumbs.push({ name: rootName, url: pageUrl(docsRoute) });

  const path = findTreePath(tree.children, url) ?? [];
  const pathname = url.replace(/^\/+/, '');
  const targetSegments = pathname.split('/').slice(1); // 去掉 docs 前缀
  let folderDepth = 0;

  for (const node of path) {
    if (node.type === 'folder') {
      folderDepth += 1;
      // 栏目存在独立索引页时才给出链接（如 /docs/providers）
      const indexPage = source.getPage(targetSegments.slice(0, folderDepth));
      if (indexPage && indexPage.url !== url && typeof node.name === 'string') {
        crumbs.push({ name: node.name, url: pageUrl(indexPage.url) });
      }
    } else if (node.type === 'page' && node.url === url && typeof node.name === 'string') {
      crumbs.push({ name: node.name, url: pageUrl(node.url) });
    }
  }

  return crumbs;
}
