import { gitConfig, githubUrl } from '@/lib/shared';

/**
 * 构建时从 GitHub 公共接口读取仓库的 Star / Fork 数，作为页脚的开源社区数据。
 * 站点是纯静态导出，只在构建阶段请求一次（同一次构建内共享同一个 Promise）；
 * 失败时静默降级为不展示，不影响构建与页面。
 */

export type RepoStats = {
  stars: number | null;
  forks: number | null;
};

const REQUEST_TIMEOUT_MS = 8_000;
const REPO_API = `https://api.github.com/repos/${gitConfig.user}/${gitConfig.repo}`;

let statsPromise: Promise<RepoStats | null> | null = null;

export function getRepoStats(): Promise<RepoStats | null> {
  statsPromise ??= loadRepoStats();
  return statsPromise;
}

async function loadRepoStats(): Promise<RepoStats | null> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'TalkifyTTS-Docs/1.0 (+https://talkify.private-cloud.site)',
    };
    const token = process.env.GITHUB_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(REPO_API, {
      next: { revalidate: 1 },
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = (await response.json()) as { stargazers_count?: unknown; forks_count?: unknown };
    const stars = typeof data.stargazers_count === 'number' ? data.stargazers_count : null;
    const forks = typeof data.forks_count === 'number' ? data.forks_count : null;
    if (stars == null && forks == null) return null;
    return { stars, forks };
  } catch (error) {
    console.warn(
      `[repo-stats] 获取 GitHub 仓库数据失败（${githubUrl}）：`,
      error instanceof Error ? error.message : String(error),
    );
    return null;
  }
}
