import { giteeConfig, giteeUrl, gitConfig, githubUrl } from '@/lib/shared';
import {
  ABI_ORDER,
  formatReleaseDate,
  parseAbiFromAssetName,
  type ReleaseAsset,
  type ReleaseChannel,
  type ReleaseHistoryAsset,
  type ReleaseHistoryBlock,
  type ReleaseHistoryData,
  type ReleaseHistoryEntry,
  type ReleaseSnapshot,
} from '@/lib/release-types';

/**
 * 构建时从 GitHub / Gitee 的发布接口拉取最新版本、APK 产物与下载次数。
 * 站点是纯静态导出，所以这里只在构建阶段运行一次（同一次构建内共享同一个 Promise）。
 * 任一平台请求失败时降级为只用另一平台，不影响构建。
 * 版本号、文件名与下载链接一律来自接口，禁止在源码里写死任何具体版本。
 */

const REQUEST_TIMEOUT_MS = 8_000;
const MAX_GITHUB_PAGES = 10;
const MAX_GITEE_PAGES = 10;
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
  body?: string | null;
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
  prerelease?: boolean;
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
        // 每次静态构建重新同步发布信息，不跨构建复用旧 APK 链接。
        next: { revalidate: 1 },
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

let githubReleasesPromise: Promise<GithubReleaseRaw[]> | null = null;

/** 同一次构建内 GitHub 全部 Release 列表只拉取一次（最新版本与历史版本共用） */
function getGithubReleaseList(headers: Record<string, string>): Promise<GithubReleaseRaw[]> {
  githubReleasesPromise ??= fetchGithubReleaseList(headers).catch((error) => {
    githubReleasesPromise = null;
    throw error;
  });
  return githubReleasesPromise;
}

let giteeReleasesPromise: Promise<GiteeReleaseRaw[]> | null = null;

async function fetchGiteeReleaseList(): Promise<GiteeReleaseRaw[]> {
  const releases: GiteeReleaseRaw[] = [];
  const seenIds = new Set<number>();

  // Gitee 列表不保证按时间倒序，不能只取第一页，否则版本较多时会漏掉最新发布
  for (let page = 1; page <= MAX_GITEE_PAGES; page += 1) {
    const { data } = await fetchJson<GiteeReleaseRaw[]>(`${GITEE_API}/releases?per_page=100&page=${page}`);
    if (!Array.isArray(data) || data.length === 0) break;

    let added = 0;
    for (const release of data) {
      if (typeof release.id === 'number') {
        if (seenIds.has(release.id)) continue;
        seenIds.add(release.id);
      }
      releases.push(release);
      added += 1;
    }

    if (data.length < 100 || added === 0) break;
  }

  return releases;
}

/** 同一次构建内 Gitee Release 列表只拉取一次（最新版本与历史版本共用） */
function getGiteeReleaseList(): Promise<GiteeReleaseRaw[]> {
  giteeReleasesPromise ??= fetchGiteeReleaseList();
  giteeReleasesPromise.catch(() => {
    giteeReleasesPromise = null;
  });
  return giteeReleasesPromise;
}

async function fetchGithubChannel(): Promise<{
  channel: ReleaseChannel | null;
  totalDownloads: number | null;
}> {
  const headers = githubHeaders();
  const [latestResult, listResult] = await Promise.allSettled([
    fetchJson<GithubReleaseRaw>(`${GITHUB_API}/releases/latest`, { headers }),
    getGithubReleaseList(headers),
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
    // 早期版本的 APK 文件名不含架构后缀（如 Talkify-release_<build>.apk），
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

function isVersionTag(tag: string): boolean {
  return /^v?\d+(?:\.\d+)*$/i.test(tag.trim());
}

function hasUsableApkAsset(release: GiteeReleaseRaw): boolean {
  return (release.assets ?? []).some((asset) => asset.name && parseAbiFromAssetName(asset.name) != null);
}

/**
 * Gitee 的 /releases/latest 不保证返回真正的版本发布（仓库里的占位发布 tag 为 "GitHub" 时
 * 会被当成最新），列表顺序也不可靠。这里从完整列表中自行挑选：只考虑带可用 APK 的正式发布，
 * 优先版本号标签并按版本号倒序，其次按创建时间倒序。
 */
function pickLatestGiteeRelease(releases: GiteeReleaseRaw[]): GiteeReleaseRaw | null {
  const withApk = releases.filter(
    (release) =>
      typeof release.tag_name === 'string' && release.tag_name.trim() !== '' && hasUsableApkAsset(release),
  );
  const stable = withApk.filter((release) => !release.prerelease);
  const candidates = stable.length > 0 ? stable : withApk;
  if (candidates.length === 0) return null;

  return [...candidates].sort((a, b) => {
    const tagA = a.tag_name!.trim();
    const tagB = b.tag_name!.trim();
    const versionLikeA = isVersionTag(tagA);
    const versionLikeB = isVersionTag(tagB);
    if (versionLikeA !== versionLikeB) return versionLikeA ? -1 : 1;
    if (versionLikeA && versionLikeB) {
      const byVersion = compareVersions(normalizeGiteeTag(tagB), normalizeGiteeTag(tagA));
      if (byVersion !== 0) return byVersion;
    }
    return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  })[0];
}

async function fetchGiteeChannel(): Promise<ReleaseChannel | null> {
  // 不走 /releases/latest：复用完整发布列表，从中筛选真正的版本发布
  const latest = pickLatestGiteeRelease(await getGiteeReleaseList());
  if (!latest?.tag_name) return null;

  const tag = latest.tag_name.trim();
  // 列表里的 assets 不带文件大小，attach_files 才有；拿不到时仍保留文件名与链接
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
    version: normalizeGiteeTag(tag),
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

/** 历史版本发布说明中固定的海外线路提醒，展示页会统一说明，不再逐条重复 */
function isReleaseBoilerplate(line: string): boolean {
  return (
    /由于(?:更新|资源)服务器位于海外/.test(line) ||
    /Gitee仓库的发布页/.test(line) ||
    /最新版安装包/.test(line)
  );
}

/** 把 GitHub Release 正文解析为标题 / 条目 / 段落块，供历史版本时间线渲染 */
function parseReleaseBody(body: string | null | undefined): ReleaseHistoryBlock[] {
  if (!body) return [];

  const blocks: ReleaseHistoryBlock[] = [];
  let paragraph: string[] = [];
  const flushParagraph = () => {
    const text = paragraph.join('').trim();
    if (text) blocks.push({ kind: 'paragraph', text });
    paragraph = [];
  };

  for (const rawLine of body.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }
    if (isReleaseBoilerplate(line)) continue;

    const heading = line.match(/^#{1,6}\s+(.*?)\s*#*$/);
    if (heading?.[1]) {
      flushParagraph();
      blocks.push({ kind: 'heading', text: heading[1].trim() });
      continue;
    }

    const item = line.match(/^(?:[-*•]|\d+[.、)])\s+(.*)$/);
    if (item?.[1]) {
      flushParagraph();
      blocks.push({ kind: 'item', text: item[1].trim() });
      continue;
    }

    paragraph.push(line);
  }
  flushParagraph();

  return blocks;
}

function compareVersions(a: string, b: string): number {
  const pa = a.split(/[^\d]+/).filter(Boolean).map(Number);
  const pb = b.split(/[^\d]+/).filter(Boolean).map(Number);
  const length = Math.max(pa.length, pb.length);
  for (let i = 0; i < length; i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function normalizeGiteeTag(tag: string): string {
  return tag.replace(/^v/i, '');
}

let historyPromise: Promise<ReleaseHistoryData> | null = null;

/** 同一次构建内只请求一次，历史版本页使用；任一平台失败时降级为可用部分 */
export function getReleaseHistory(): Promise<ReleaseHistoryData> {
  historyPromise ??= loadReleaseHistory();
  return historyPromise;
}

async function loadReleaseHistory(): Promise<ReleaseHistoryData> {
  const [githubResult, giteeResult] = await Promise.allSettled([
    getGithubReleaseList(githubHeaders()),
    getGiteeReleaseList(),
  ]);

  let releases: GithubReleaseRaw[] = [];
  if (githubResult.status === 'fulfilled') {
    releases = githubResult.value;
  } else {
    console.warn('[release] 获取 GitHub 历史版本失败：', errorMessage(githubResult.reason));
  }

  // Gitee 只镜像了近期部分版本：按版本号索引 APK 文件名 → 国内直链
  const giteeAssetsByVersion = new Map<string, Map<string, string>>();
  if (giteeResult.status === 'fulfilled') {
    for (const release of giteeResult.value) {
      if (!release?.tag_name) continue;
      const assetMap = new Map<string, string>();
      for (const asset of release.assets ?? []) {
        if (!asset.name || !asset.browser_download_url) continue;
        if (!asset.name.toLowerCase().endsWith('.apk')) continue;
        assetMap.set(asset.name, asset.browser_download_url);
      }
      if (assetMap.size > 0) giteeAssetsByVersion.set(normalizeGiteeTag(release.tag_name), assetMap);
    }
  } else {
    console.warn('[release] 获取 Gitee 历史版本失败，历史版本页将只提供 GitHub 下载：', errorMessage(giteeResult.reason));
  }

  const entries: ReleaseHistoryEntry[] = [];
  let totalDownloads: number | null = githubResult.status === 'fulfilled' ? 0 : null;

  for (const release of releases) {
    if (release.draft || !release.tag_name) continue;
    const tag = release.tag_name;
    const version = normalizeGiteeTag(tag);
    const giteeAssetMap = giteeAssetsByVersion.get(version);

    const assets: ReleaseHistoryAsset[] = [];
    for (const asset of release.assets ?? []) {
      if (!asset.name || !asset.browser_download_url) continue;
      if (!asset.name.toLowerCase().endsWith('.apk')) continue;

      const downloads = typeof asset.download_count === 'number' ? asset.download_count : null;
      if (totalDownloads != null) totalDownloads += downloads ?? 0;

      assets.push({
        name: asset.name,
        abi: parseAbiFromAssetName(asset.name),
        size: typeof asset.size === 'number' && asset.size > 0 ? asset.size : null,
        url: asset.browser_download_url,
        giteeUrl: giteeAssetMap?.get(asset.name) ?? null,
        downloads,
      });
    }

    assets.sort((a, b) => {
      if (a.abi && b.abi) return ABI_ORDER.indexOf(a.abi) - ABI_ORDER.indexOf(b.abi);
      if (a.abi) return -1;
      if (b.abi) return 1;
      return a.name.localeCompare(b.name);
    });

    const releaseDownloads = assets.reduce<number | null>(
      (sum, asset) =>
        asset.downloads == null ? sum : (sum ?? 0) + asset.downloads,
      null,
    );

    entries.push({
      version,
      tag,
      publishedAt: release.published_at ?? null,
      dateLabel: formatReleaseDate(release.published_at),
      releaseUrl: `${githubUrl}/releases/tag/${encodeURIComponent(tag)}`,
      mirroredOnGitee: assets.some((asset) => asset.giteeUrl != null),
      totalDownloads: releaseDownloads,
      blocks: parseReleaseBody(release.body),
      assets,
    });
  }

  entries.sort((a, b) => {
    const byVersion = compareVersions(b.version, a.version);
    if (byVersion !== 0) return byVersion;
    return (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');
  });

  return {
    entries,
    totalDownloads,
    giteeMirroredVersions: entries.filter((entry) => entry.mirroredOnGitee).length,
  };
}
