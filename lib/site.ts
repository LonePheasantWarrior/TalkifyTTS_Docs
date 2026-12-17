import { basePath, giteeUrl, githubUrl, qqGroup } from './shared';

export const siteUrl = {
  github: githubUrl,
  gitee: giteeUrl,
  releases: `${githubUrl}/releases/latest`,
  giteeReleases: `${giteeUrl}/releases/latest`,
  issues: `${githubUrl}/issues`,
  qqGroup,
  basePath,
  /** 站内资源地址（自动带 basePath，供客户端组件使用） */
  asset(path: string) {
    return `${basePath}${path}`;
  },
};
