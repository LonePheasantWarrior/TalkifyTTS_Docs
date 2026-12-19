import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';
import { siteUrl } from './site';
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
        url: siteUrl.giteeReleases,
        external: true,
      },
    ],
    themeSwitch: {
      enabled: true,
      mode: 'light-dark-system',
    },
  };
}

export { appName };
