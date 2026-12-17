import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, giteeUrl, gitConfig } from './shared';
import { Logo } from '@/components/Logo';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo compact />,
      url: '/',
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    links: [
      {
        text: '首页',
        url: '/',
      },
      {
        text: '用户手册',
        url: '/docs',
      },
      {
        type: 'button',
        text: 'Gitee 下载',
        url: giteeUrl,
        external: true,
      },
    ],
    themeSwitch: {
      enabled: true,
    },
  };
}

export { appName };
