import { giteeConfig, giteeUrl } from '@/lib/shared';
import { compareVersions, normalizeAssets, normalizeTag } from './release-data';
import { parseAbiFromAssetName, type ReleaseChannel } from './release-types';

export const MAX_GITEE_PAGES = 10;
export const GITEE_API = `https://gitee.com/api/v5/repos/${giteeConfig.user}/${giteeConfig.repo}`;

export type GiteeAssetRaw = {
  name?: string;
  size?: number;
  browser_download_url?: string;
};

export type GiteeReleaseRaw = {
  id?: number;
  tag_name?: string;
  created_at?: string | null;
  prerelease?: boolean;
  assets?: GiteeAssetRaw[];
};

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
export function pickLatestGiteeRelease(releases: GiteeReleaseRaw[]): GiteeReleaseRaw | null {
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
      const byVersion = compareVersions(normalizeTag(tagB), normalizeTag(tagA));
      if (byVersion !== 0) return byVersion;
    }
    return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  })[0];
}

export function giteeChannel(latest: GiteeReleaseRaw, files = latest.assets ?? []): ReleaseChannel {
  const tag = latest.tag_name!.trim();
  return {
    source: 'gitee',
    version: normalizeTag(tag),
    publishedAt: latest.created_at ?? null,
    releaseUrl: `${giteeUrl}/releases/tag/${encodeURIComponent(tag)}`,
    assets: normalizeAssets(files, false),
  };
}

export function indexMirrors(releases: GiteeReleaseRaw[]) {
  const giteeAssetsByVersion = new Map<string, Map<string, string>>();
  for (const release of releases) {
    if (!release?.tag_name) continue;
    const assetMap = new Map<string, string>();
    for (const asset of release.assets ?? []) {
      if (!asset.name || !asset.browser_download_url) continue;
      if (!asset.name.toLowerCase().endsWith('.apk')) continue;
      assetMap.set(asset.name, asset.browser_download_url);
    }
    if (assetMap.size > 0) giteeAssetsByVersion.set(normalizeTag(release.tag_name), assetMap);
  }
  return giteeAssetsByVersion;
}
