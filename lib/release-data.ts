import { gitConfig, githubUrl } from '@/lib/shared';
import {
  ABI_ORDER, formatReleaseDate, parseAbiFromAssetName,
  type ReleaseAsset, type ReleaseChannel, type ReleaseHistoryAsset,
  type ReleaseHistoryBlock, type ReleaseHistoryData, type ReleaseHistoryEntry,
} from '@/lib/release-types';

export const GITHUB_API = `https://api.github.com/repos/${gitConfig.user}/${gitConfig.repo}`;

type GithubAssetRaw = {
  name?: string;
  size?: number;
  browser_download_url?: string;
  download_count?: number;
};

export type GithubReleaseRaw = {
  tag_name?: string;
  published_at?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  body?: string | null;
  assets?: GithubAssetRaw[];
};

export function normalizeAssets(
  rawAssets: GithubAssetRaw[],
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

export function githubChannel(latest: GithubReleaseRaw): ReleaseChannel | null {
  if (!latest.tag_name || latest.draft || latest.prerelease) return null;
  const tag = latest.tag_name;
  return {
    source: 'github',
    version: tag.replace(/^v/i, ''),
    publishedAt: latest.published_at ?? null,
    releaseUrl: `${githubUrl}/releases/tag/${encodeURIComponent(tag)}`,
    assets: normalizeAssets(latest.assets ?? [], true),
  };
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

export function compareVersions(a: string, b: string): number {
  const pa = a.split(/[^\d]+/).filter(Boolean).map(Number);
  const pb = b.split(/[^\d]+/).filter(Boolean).map(Number);
  const length = Math.max(pa.length, pb.length);
  for (let i = 0; i < length; i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function normalizeTag(tag: string): string {
  return tag.replace(/^v/i, '');
}

export function buildReleaseHistory(
  releases: GithubReleaseRaw[] | null,
  giteeAssetsByVersion: Map<string, Map<string, string>>,
): ReleaseHistoryData {
  const entries: ReleaseHistoryEntry[] = [];
  let totalDownloads: number | null = releases !== null ? 0 : null;

  for (const release of releases ?? []) {
    if (release.draft || !release.tag_name) continue;
    const tag = release.tag_name;
    const version = normalizeTag(tag);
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
