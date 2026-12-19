/**
 * 安装包发布信息的纯类型与格式化工具。
 * 不包含任何网络请求，服务端（构建时抓取）与客户端（AbiPicker）都可以安全引用。
 */

export const ABI_ORDER = ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'universal'] as const;

export type AbiKey = (typeof ABI_ORDER)[number];

export type ReleaseSource = 'github' | 'gitee';

export type ReleaseAsset = {
  abi: AbiKey;
  /** 仓库发布页中的真实文件名，例如 Talkify-v<version>-arm64-v8a.apk */
  name: string;
  size: number | null;
  url: string;
  /** GitHub 平台公开的下载次数；Gitee API 不提供该字段 */
  downloads: number | null;
};

export type ReleaseChannel = {
  source: ReleaseSource;
  /** 去掉前导 v 的版本号，例如 <version> */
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

export type ReleaseHistoryAsset = {
  /** 发布页中的真实文件名，如 Talkify-v<version>-arm64-v8a.apk */
  name: string;
  /** 旧版单包发布物没有架构后缀，此时为 null */
  abi: AbiKey | null;
  size: number | null;
  /** GitHub 直链 */
  url: string;
  /** Gitee 国内镜像直链；未镜像该版本或产物时为 null */
  giteeUrl: string | null;
  downloads: number | null;
};

export type ReleaseHistoryBlock = {
  kind: 'heading' | 'item' | 'paragraph';
  text: string;
};

export type ReleaseHistoryEntry = {
  /** 去掉前导 v 的版本号，如 <version> */
  version: string;
  tag: string;
  publishedAt: string | null;
  /** 构建期按北京时间格式化好的 YYYY-MM-DD，避免客户端水合时区不一致 */
  dateLabel: string | null;
  releaseUrl: string;
  /** 该版本是否至少有一个产物可从 Gitee 国内直链下载 */
  mirroredOnGitee: boolean;
  totalDownloads: number | null;
  blocks: ReleaseHistoryBlock[];
  assets: ReleaseHistoryAsset[];
};

export type ReleaseHistoryData = {
  /** 按版本号从新到旧排序 */
  entries: ReleaseHistoryEntry[];
  /** GitHub 全部历史版本 APK 的累计下载次数 */
  totalDownloads: number | null;
  /** 拥有 Gitee 国内直链的版本数量 */
  giteeMirroredVersions: number;
};

export const ABI_SHORT_LABELS: Record<AbiKey, string> = {
  'arm64-v8a': '主流手机',
  'armeabi-v7a': '32 位旧机',
  x86_64: '电脑模拟器',
  universal: '通用包',
};

/** 千分位格式化，不依赖运行环境 locale，避免 SSR / 客户端水合不一致 */
export function formatCount(count: number | null | undefined): string | null {
  if (count == null || !Number.isFinite(count)) return null;
  return Math.round(count)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 固定按北京时间（UTC+8）输出 YYYY-MM-DD，保证构建端与客户端文本一致 */
export function formatReleaseDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return null;
  const beijing = new Date(timestamp + 8 * 60 * 60 * 1000);
  const year = beijing.getUTCFullYear();
  const month = String(beijing.getUTCMonth() + 1).padStart(2, '0');
  const day = String(beijing.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
