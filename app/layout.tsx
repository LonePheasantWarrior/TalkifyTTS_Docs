import type { Metadata, Viewport } from 'next';
import './global.css';
import { Provider } from '@/components/provider';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';

export const metadata: Metadata = {
  metadataBase: new URL('https://talkify.private-cloud.site'),
  title: {
    default: 'Talkify 用户手册 · 把大模型声音装进你的阅读软件',
    template: '%s · Talkify 用户手册',
  },
  description:
    'Talkify 是一款 Android 系统级 TTS 引擎：接入 10 家云端语音服务与本地离线音色，支持沉浸式分角色朗读。这里是完整、简洁、图文并茂的用户手册。',
  keywords: ['Talkify', 'TTS', '文字转语音', 'Android', '开源阅读', 'Legado', '沉浸式朗读', '大模型语音合成'],
  authors: [{ name: 'LonePheasantWarrior', url: 'https://github.com/LonePheasantWarrior/TalkifyTTS' }],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: 'Talkify 用户手册',
    title: 'Talkify 用户手册',
    description: '把大模型声音装进你的阅读软件。安装、配置、沉浸式朗读，一篇手册全部搞懂。',
    images: [{ url: '/icon.png', width: 192, height: 192, alt: 'Talkify' }],
  },
  twitter: {
    card: 'summary',
    title: 'Talkify 用户手册',
    description: '把大模型声音装进你的阅读软件。安装、配置、沉浸式朗读，一篇手册全部搞懂。',
  },
};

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
