import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: '页面未找到',
  robots: { index: false, follow: true },
};

const quickLinks = [
  { label: '下载与安装', href: '/docs/start/install' },
  { label: '供应商配置', href: '/docs/providers' },
  { label: '沉浸式朗读', href: '/docs/features/immersive' },
  { label: '常见问题', href: '/docs/help/faq' },
];

/**
 * GitHub Pages 会把根目录的 404.html 用于未知路径；
 * Next 静态导出会由这个文件生成它，替代默认的简陋 404。
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="relative isolate flex flex-1 flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] overflow-hidden">
          <div className="tf-grid-bg absolute inset-0" />
        </div>

        <div className="tf-surface w-full max-w-2xl rounded-[1.75rem] px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="relative">
            <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-fd-muted-foreground">
              404 · Page Not Found
            </p>
            <h1 className="mt-4 text-[clamp(2rem,8.5vw,3.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-fd-foreground">
              这一页走丢了，
              <br />
              <span className="tf-underline-grad">声音还在</span>
            </h1>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-fd-muted-foreground sm:text-[0.98rem]">
              链接可能已经过期，或页面被移动到了别处。回到首页或翻翻用户手册，继续把喜欢的声音装进阅读软件。
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8">
              <Link
                href="/"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-olive px-5 text-sm font-semibold text-[hsl(68_60%_94%)] shadow-lg shadow-brand-olive/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-olive/30 dark:bg-brand-lime dark:text-brand-ink dark:shadow-brand-lime/15"
              >
                回到首页
              </Link>
              <Link
                href="/docs"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-fd-border/80 bg-fd-background/70 px-5 text-sm font-semibold text-fd-foreground backdrop-blur-md transition hover:-translate-y-0.5 hover:border-fd-primary/40"
              >
                打开用户手册
                <span aria-hidden className="transition group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-fd-border/50 pt-6 text-xs text-fd-muted-foreground">
              {quickLinks.map((link) => (
                <Link key={link.href} href={link.href} className="py-0.5 transition hover:text-fd-foreground">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
