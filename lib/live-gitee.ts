'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  GITEE_API, MAX_GITEE_PAGES, giteeChannel, indexMirrors, pickLatestGiteeRelease,
  type GiteeReleaseRaw,
} from './gitee-release';
import type { ReleaseChannel } from './release-types';

type MirrorData = {
  channel: ReleaseChannel;
  mirrors: ReturnType<typeof indexMirrors>;
};

let current: MirrorData | null = null;
let nextCheck = 0;
let fallback: ReleaseChannel | null | undefined;
const listeners = new Set<() => void>();

function publish(data: MirrorData) {
  current = data;
  listeners.forEach((notify) => notify());
}

async function request(path: string, signal: AbortSignal) {
  const response = await fetch(`${GITEE_API}/releases${path}`, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error(`Gitee HTTP ${response.status}`);
  return response;
}

async function loadList(signal: AbortSignal) {
  const releases: GiteeReleaseRaw[] = [];
  for (let page = 1; page <= MAX_GITEE_PAGES; page++) {
    const response = await request(`?per_page=100&page=${page}`, signal);
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('Invalid Gitee release list');
    releases.push(...items);
    const pages = Number(response.headers.get('total_page'));
    if (pages ? page >= pages : items.length < 100) return releases;
  }
  throw new Error('Incomplete Gitee release list');
}

export async function refreshGitee() {
  if (document.hidden || Date.now() < nextCheck) return;
  nextCheck = Date.now() + 60_000;
  try {
    const signal = AbortSignal.timeout(6000);
    const releases = await loadList(signal);
    const latest = pickLatestGiteeRelease(releases);
    if (!latest) return;
    const channel = giteeChannel(latest);
    if (!channel.assets.length) return;
    const mirrors = indexMirrors(releases);

    // 列表已包含下载地址。沿用相同文件的大小，新包先展示，再补充大小。
    const previous = current?.channel ?? fallback;
    for (const asset of channel.assets) {
      asset.size ??= previous?.assets.find((file) => file.url === asset.url)?.size ?? null;
    }
    publish({ channel, mirrors });
    // 历史页使用 GitHub 的文件大小，无需额外请求 Gitee 附件。
    if (fallback === undefined || typeof latest.id !== 'number' || channel.assets.every((asset) => asset.size)) return;

    const response = await request(`/${latest.id}/attach_files`, signal);
    const files = await response.json();
    if (!Array.isArray(files)) return;
    const details = giteeChannel(latest, files);
    const assets = channel.assets.map((asset) =>
      details.assets.find((file) => file.url === asset.url && file.size) ?? asset
    );
    publish({ channel: { ...channel, assets }, mirrors });
  } catch {
    // 列表失败保留旧快照；附件失败仍可使用刚更新的直链。
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', refreshGitee);
    window.addEventListener('online', refreshGitee);
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      document.removeEventListener('visibilitychange', refreshGitee);
      window.removeEventListener('online', refreshGitee);
    }
  };
}

export function useGitee(initial?: ReleaseChannel | null) {
  const data = useSyncExternalStore(subscribe, () => current, () => null);
  useEffect(() => {
    fallback = initial;
    void refreshGitee();
  }, [initial]);
  return data;
}
