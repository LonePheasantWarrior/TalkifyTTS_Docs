import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;
export const dynamic = 'force-static';

// 静态搜索模式：构建时把索引烘焙成 JSON，浏览器端本地检索
export const { staticGET: GET } = createFromSource(source);
