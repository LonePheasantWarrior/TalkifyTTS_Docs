import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Talkify';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

export const gitConfig = {
  user: 'LonePheasantWarrior',
  repo: 'TalkifyTTS',
  branch: 'main',
};

export const giteeConfig = {
  user: 'LonePheasantWarrior',
  repo: 'talkify',
};

export const giteeUrl = `https://gitee.com/${giteeConfig.user}/${giteeConfig.repo}`;
export const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
export const qqGroup = '1087849270';

/** 静态部署到 GitHub Pages 项目页时的子路径前缀，本地构建为空字符串 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
