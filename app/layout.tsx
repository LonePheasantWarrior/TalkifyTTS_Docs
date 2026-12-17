import type { Metadata, Viewport } from 'next';
import './global.css';
import { Provider } from '@/components/provider';

export const metadata: Metadata = {
  metadataBase: new URL('https://talkify.private-cloud.site'),
  title: {
    default: 'Talkify 用户手册 · 把大模型声音装进你的阅读软件',
    template: '%s · Talkify 用户手册',
  },
  description:
    'Talkify 是一款 Android 系统级 TTS 引擎：接入 8 家云端大模型与本地离线音色，支持沉浸式分角色朗读。这里是完整、简洁、图文并茂的用户手册。',
  keywords: ['Talkify', 'TTS', '文字转语音', 'Android', '开源阅读', 'Legado', '沉浸式朗读', '大模型语音合成'],
  authors: [{ name: 'LonePheasantWarrior', url: 'https://github.com/LonePheasantWarrior/TalkifyTTS' }],
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: 'Talkify 用户手册',
    title: 'Talkify 用户手册',
    description: '把大模型声音装进你的阅读软件。安装、配置、沉浸式朗读，一篇手册全部搞懂。',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f6ec' },
    { media: '(prefers-color-scheme: dark)', color: '#10140b' },
  ],
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
