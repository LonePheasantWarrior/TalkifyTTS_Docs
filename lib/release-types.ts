/**
 * 安装包发布信息的纯类型与格式化工具。
 * 不包含任何网络请求，服务端（构建时抓取）与客户端（AbiPicker）都可以安全引用。
 */

export const ABI_ORDER = ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'universal'] as const;

export type AbiKey = (typeof ABI_ORDER)[number];

export type ReleaseSource = 'github' | 'gitee';

export type ReleaseAsset = {
  abi: AbiKey;
  /** 仓库发布页中的真实文件名，例如 Talkify-v1.1.1-arm64-v8a.apk */
  name: string;
  size: number | null;
  url: string;
  /** GitHub 平台公开的下载次数；Gitee API 不提供该字段 */
  downloads: number | null;
};

export type ReleaseChannel = {
  source: ReleaseSource;
  /** 去掉前导 v 的版本号，例如 1.1.1 */
  version: string;
  publishedAt: string | null;
  releaseUrl: string;
  assets: ReleaseAsset[];
};

export type ReleaseSnapshot = {
  github: ReleaseChannel | null;
  gitee: ReleaseChannel | null;
  /** GitHub 全部历史版本 APK 的累计下载次数 */
  githubTotalDownloads: number | null;
};

const ABI_PATTERN = /(?:^|[-_.])(arm64-v8a|armeabi-v7a|x86_64|universal)(?:[-_.]|$)/i;

/** 从发布产物文件名解析架构；非 APK 或无法识别架构时返回 null */
export function parseAbiFromAssetName(name: string): AbiKey | null {
  if (!name.toLowerCase().endsWith('.apk')) return null;
  const match = name.match(ABI_PATTERN);
  if (!match) return null;
  return match[1].toLowerCase() as AbiKey;
}

export function findAsset(channel: ReleaseChannel | null, abi: AbiKey): ReleaseAsset | null {
  return channel?.assets.find((asset) => asset.abi === abi) ?? null;
}

/** 优先使用 GitHub 最新版本；GitHub 不可用时退回 Gitee */
export function primaryChannel(snapshot: ReleaseSnapshot): ReleaseChannel | null {
  return snapshot.github ?? snapshot.gitee;
}

export function versionLabel(version: string | null | undefined): string | null {
  if (!version) return null;
  return `v${version.replace(/^v/i, '')}`;
}

export function formatBytes(bytes: number | null | undefined): string | null {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return null;
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = unit === 0 || value >= 10 ? Math.round(value) : value.toFixed(1);
  return `${rounded} ${units[unit]}`;
}

/** 千分位格式化，不依赖运行环境 locale，避免 SSR / 客户端水合不一致 */
export function formatCount(count: number | null | undefined): string | null {
  if (count == null || !Number.isFinite(count)) return null;
  return Math.round(count)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
