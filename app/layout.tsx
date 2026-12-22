import type { Metadata, Viewport } from 'next';
import './global.css';
import { Provider } from '@/components/provider';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { buildRootMetadata } from '@/lib/seo';

// 站点级 Metadata 统一由 lib/seo.ts 构造；页面级 canonical / OG 在各页面覆写
export const metadata: Metadata = buildRootMetadata();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f6ec' },
    { media: '(prefers-color-scheme: dark)', color: '#10140b' },
  ],
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <AmbientBackdrop />
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
