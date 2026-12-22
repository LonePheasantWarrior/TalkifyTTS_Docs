import { getPageBreadcrumbs, source } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { ScrollProgress } from '@/components/ScrollProgress';
import { JsonLd } from '@/components/JsonLd';
import { getPageImageUrl } from '@/lib/shared';
import { isShallowGitClone } from '@/lib/git';
import { buildDocMetadata, toAbsoluteUrl } from '@/lib/seo';
import { breadcrumbJsonLd, techArticleJsonLd } from '@/lib/structured-data';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();

  const lastModified = !isShallowGitClone() ? page.data.lastModified : undefined;
  const image = toAbsoluteUrl(getPageImageUrl(page).url);
  const indexable = !page.data.noindex;

  const structuredData = indexable
    ? [
        techArticleJsonLd({
          path: page.url,
          title: page.data.title,
          description: page.data.description,
          image,
          modified: lastModified,
        }),
        breadcrumbJsonLd(getPageBreadcrumbs(page.url)),
      ]
    : null;

  return (
    <>
      <ScrollProgress />
      {structuredData && <JsonLd data={structuredData} />}
      <DocsPage toc={toc} full={page.data.full}>
        <div className="tf-page-accent" />
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
        <DocsBody>
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return buildDocMetadata({
    path: page.url,
    title: page.data.title,
    description: page.data.description,
    image: getPageImageUrl(page).url,
    noindex: page.data.noindex,
    lastModified: !isShallowGitClone() ? page.data.lastModified : undefined,
  });
}
