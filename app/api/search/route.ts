import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;
export const dynamic = 'force-static';

// 静态搜索模式：构建时把索引烘焙成 JSON，浏览器端本地检索。
// 旧地址 /docs/features/local 只是指向新页的说明，不进入搜索索引。
const { staticGET } = createFromSource(source, {
  buildIndex: async (page) => {
    const structuredData =
      typeof page.data.structuredData === 'function'
        ? await page.data.structuredData()
        : page.data.structuredData;

    if (page.url === '/docs/features/local') {
      return {
        id: page.url,
        title: page.data.title,
        description: '',
        url: page.url,
        structuredData: { headings: [], contents: [] },
      };
    }

    return {
      id: page.url,
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      structuredData: structuredData ?? { headings: [], contents: [] },
    };
  },
});

export { staticGET as GET };
