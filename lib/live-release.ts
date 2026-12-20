'use client';

import { useSyncExternalStore } from 'react';
import { useGitee, refreshGitee } from './live-gitee';
import { GITHUB_API, githubChannel } from './release-data';
import type { ReleaseChannel, ReleaseSnapshot } from './release-types';

let latest: ReleaseChannel | null = null;
let nextCheck = 0;
const listeners = new Set<() => void>();

export async function fetchReleases(path: string, signal: AbortSignal) {
  const response = await fetch(`${GITHUB_API}/releases${path}`, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  return response;
}

// 首页多个入口共享结果。只在进入页面、回到前台或打开下载时检查，不轮询。
export function refreshLatest() {
  void refreshGithub();
  void refreshGitee();
}

async function refreshGithub() {
  if (document.hidden || Date.now() < nextCheck) return;
  nextCheck = Date.now() + 60_000;

  try {
    const response = await fetchReleases('/latest', AbortSignal.timeout(5000));
    const channel = githubChannel(await response.json());
    // 发布过程中可能还没传完安装包，保留上一次可用的下载入口。
    if (!channel?.assets.length) return;
    latest = channel;
    listeners.forEach((notify) => notify());
  } catch {
    // 网络超时或限流时保留上次成功结果或静态快照。
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', refreshGithub);
    window.addEventListener('online', refreshGithub);
    void refreshGithub();
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      document.removeEventListener('visibilitychange', refreshGithub);
      window.removeEventListener('online', refreshGithub);
    }
  };
}

export function useLiveRelease(initial: ReleaseSnapshot): ReleaseSnapshot {
  const github = useSyncExternalStore(subscribe, () => latest, () => null);
  const gitee = useGitee(initial.gitee)?.channel;
  return { ...initial, github: github ?? initial.github, gitee: gitee ?? initial.gitee };
}
