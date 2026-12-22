import { serializeJsonLd } from '@/lib/structured-data';

/** 输出结构化的 JSON-LD 脚本标签，内容经安全转义 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
