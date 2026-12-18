import { giteeConfig, giteeUrl, gitConfig, githubUrl } from '@/lib/shared';
import {
  ABI_ORDER,
  parseAbiFromAssetName,
  type ReleaseAsset,
  type ReleaseChannel,
  type ReleaseSnapshot,
} from '@/lib/release-types';

/**
 * 构建时从 GitHub / Gitee 的发布接口拉取最新版本、APK 产物与下载次数。
 * 站点是纯静态导出，所以这里只在构建阶段运行一次（同一次构建内共享同一个 Promise）。
 * 任一平台请求失败时降级为只用另一平台，不影响构建。
 */

const REQUEST_TIMEOUT_MS = 8_000;
const MAX_GITHUB_PAGES = 10;
const USER_AGENT = 'TalkifyTTS-Docs/1.0 (+https://talkify.private-cloud.site)';

const GITHUB_API = `https://api.github.com/repos/${gitConfig.user}/${gitConfig.repo}`;
const GITEE_API = `https://gitee.com/api/v5/repos/${giteeConfig.user}/${giteeConfig.repo}`;

type JsonResponse<T> = {
  data: T;
  nextUrl: string | null;
};

type GithubAssetRaw = {
  name?: string;
  size?: number;
  browser_download_url?: string;
  download_count?: number;
};

type GithubReleaseRaw = {
  tag_name?: string;
  published_at?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GithubAssetRaw[];
};

type GiteeAssetRaw = {
  name?: string;
  size?: number;
  browser_download_url?: string;
};

type GiteeReleaseRaw = {
  id?: number;
  tag_name?: string;
  created_at?: string | null;
  assets?: GiteeAssetRaw[];
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function parseNextLink(link: string | null): string | null {
  if (!link) return null;
  const match = link.match(/<([^>]+)>\s*;\s*rel="next"/);
  return match?.[1] ?? null;
}

async function fetchJson<T>(
  url: string,
  options: { headers?: Record<string, string>; attempts?: number } = {},
): Promise<JsonResponse<T>> {
  const { headers = {}, attempts = 2 } = options;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': USER_AGENT,
          ...headers,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());
        // 除限流外的 4xx 重试没有意义
        const fatal = response.status >= 400 && response.status < 500 && response.status !== 429;
        if (fatal) throw Object.assign(error, { fatal: true });
        throw error;
      }

      return {
        data: (await response.json()) as T,
        nextUrl: parseNextLink(response.headers.get('link')),
      };
    } catch (error) {
      lastError = error;
      if ((error as { fatal?: boolean }).fatal || attempt === attempts) break;
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }

  throw lastError;
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function normalizeAssets(
  rawAssets: Array<{ name?: string; size?: number; browser_download_url?: string; download_count?: number }>,
  withDownloads: boolean,
): ReleaseAsset[] {
  const assets: ReleaseAsset[] = [];

  for (const item of rawAssets) {
    if (!item.name || !item.browser_download_url) continue;
    const abi = parseAbiFromAssetName(item.name);
    if (!abi) continue;

    assets.push({
      abi,
      name: item.name,
      size: typeof item.size === 'number' && item.size > 0 ? item.size : null,
      url: item.browser_download_url,
      downloads: withDownloads && typeof item.download_count === 'number' ? item.download_count : null,
    });
  }

  return assets.sort((a, b) => ABI_ORDER.indexOf(a.abi) - ABI_ORDER.indexOf(b.abi));
}

async function fetchGithubReleaseList(headers: Record<string, string>): Promise<GithubReleaseRaw[]> {
  const releases: GithubReleaseRaw[] = [];
  let url: string | null = `${GITHUB_API}/releases?per_page=100`;

  for (let page = 0; url && page < MAX_GITHUB_PAGES; page += 1) {
    const result: JsonResponse<GithubReleaseRaw[]> = await fetchJson<GithubReleaseRaw[]>(url, { headers });
    if (Array.isArray(result.data)) releases.push(...result.data);
    url = result.nextUrl;
  }

  return releases;
}

async function fetchGithubChannel(): Promise<{
  channel: ReleaseChannel | null;
  totalDownloads: number | null;
}> {
  const headers = githubHeaders();
  const [latestResult, listResult] = await Promise.allSettled([
    fetchJson<GithubReleaseRaw>(`${GITHUB_API}/releases/latest`, { headers }),
    fetchGithubReleaseList(headers),
  ]);

  let releases: GithubReleaseRaw[] = [];
  if (listResult.status === 'fulfilled') {
    releases = listResult.value;
  } else {
    console.warn('[release] 获取 GitHub Releases 列表失败：', errorMessage(listResult.reason));
  }

  let latest: GithubReleaseRaw | null = null;
  if (latestResult.status === 'fulfilled') {
    latest = latestResult.value.data;
  } else {
    console.warn('[release] 获取 GitHub 最新版本失败：', errorMessage(latestResult.reason));
    latest = releases.find((release) => !release.draft && !release.prerelease) ?? null;
  }

  if (!latest?.tag_name) {
    return { channel: null, totalDownloads: null };
  }

  const tag = latest.tag_name;
  const channel: ReleaseChannel = {
    source: 'github',
    version: tag.replace(/^v/i, ''),
    publishedAt: latest.published_at ?? null,
    releaseUrl: `${githubUrl}/releases/tag/${encodeURIComponent(tag)}`,
    assets: normalizeAssets(latest.assets ?? [], true),
  };

  let totalDownloads: number | null = null;
  if (listResult.status === 'fulfilled') {
    // 早期版本的 APK 文件名不含架构后缀（如 Talkify-release_1.0.28.apk），
    // 累计下载按全部发布产物计，不能套用架构解析。
    totalDownloads = releases.reduce((total, release) => {
      if (release.draft) return total;
      return (
        total +
        (release.assets ?? []).reduce((sum, asset) => {
          if (!asset.name || !asset.name.toLowerCase().endsWith('.apk')) return sum;
          return sum + (typeof asset.download_count === 'number' ? asset.download_count : 0);
        }, 0)
      );
    }, 0);
  }

  return { channel, totalDownloads };
}

async function fetchGiteeChannel(): Promise<ReleaseChannel | null> {
  const { data: latest } = await fetchJson<GiteeReleaseRaw>(`${GITEE_API}/releases/latest`);
  if (!latest?.tag_name) return null;

  const tag = latest.tag_name;
  // /releases/latest 的 assets 不带文件大小，attach_files 才有；拿不到时仍保留文件名与链接
  let files: GiteeAssetRaw[] = Array.isArray(latest.assets) ? latest.assets : [];
  if (typeof latest.id === 'number') {
    try {
      const { data } = await fetchJson<GiteeAssetRaw[]>(`${GITEE_API}/releases/${latest.id}/attach_files`);
      if (Array.isArray(data) && data.length > 0) files = data;
    } catch (error) {
      console.warn('[release] 获取 Gitee 附件信息失败，将不展示安装包体积：', errorMessage(error));
    }
  }

  return {
    source: 'gitee',
    version: tag.replace(/^v/i, ''),
    publishedAt: latest.created_at ?? null,
    releaseUrl: `${giteeUrl}/releases/tag/${encodeURIComponent(tag)}`,
    assets: normalizeAssets(files, false),
  };
}

let snapshotPromise: Promise<ReleaseSnapshot> | null = null;

/** 同一次构建 / 开发服务器进程内只请求一次发布接口 */
export function getReleaseSnapshot(): Promise<ReleaseSnapshot> {
  snapshotPromise ??= loadReleaseSnapshot();
  return snapshotPromise;
}

async function loadReleaseSnapshot(): Promise<ReleaseSnapshot> {
  const [githubResult, giteeResult] = await Promise.allSettled([
    fetchGithubChannel(),
    fetchGiteeChannel(),
  ]);

  let github: ReleaseChannel | null = null;
  let githubTotalDownloads: number | null = null;
  if (githubResult.status === 'fulfilled') {
    github = githubResult.value.channel;
    githubTotalDownloads = githubResult.value.totalDownloads;
  } else {
    console.warn('[release] 获取 GitHub 发布信息失败：', errorMessage(githubResult.reason));
  }

  let gitee: ReleaseChannel | null = null;
  if (giteeResult.status === 'fulfilled') {
    gitee = giteeResult.value;
  } else {
    console.warn('[release] 获取 Gitee 发布信息失败：', errorMessage(giteeResult.reason));
  }

  if (!github && !gitee) {
    console.warn('[release] GitHub 与 Gitee 发布信息均不可用，安装包选择器将退化为跳转发布页。');
  }

  return { github, gitee, githubTotalDownloads };
}
