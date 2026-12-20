'use client';

import { useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { DownloadGuideDialog } from '@/components/download-guide';
import { useLiveRelease, refreshLatest } from '@/lib/live-release';
import { formatBytes, primaryChannel, versionLabel, type ReleaseSnapshot } from '@/lib/release-types';

/**
 * 首页「下载 APK」按钮：点击后打开与文档页同源的下载引导弹窗（选设备类型 → 选线路）。
 * 触发按钮的样式由 className 传入，children 自定义内容。
 */
export function HomeDownloadButton({
  release: initial,
  className,
  children,
  ariaLabel,
}: {
  release: ReleaseSnapshot;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const release = useLiveRelease(initial);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          refreshLatest();
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={cn('cursor-pointer', className)}
      >
        {children}
      </button>
      <DownloadGuideDialog
        open={open}
        release={release}
        onClose={() => setOpen(false)}
        returnFocusRef={triggerRef}
      />
    </>
  );
}

export function HomeVersion({ release }: { release: ReleaseSnapshot }) {
  return versionLabel(primaryChannel(useLiveRelease(release))?.version) ?? '最新版';
}

export function HomePackage({ release: initial }: { release: ReleaseSnapshot }) {
  const release = useLiveRelease(initial);
  const primary = primaryChannel(release);
  const version = versionLabel(primary?.version);
  const giteeVersion = versionLabel(release.gitee?.version);
  const primaryDownload = primary
    ? (primary.assets.find((asset) => asset.abi === 'arm64-v8a') ?? primary.assets[0])
    : null;
  const primaryDownloadSize = formatBytes(primaryDownload?.size);
  return (
    <>
      {primaryDownload && (
        <span className="break-all font-mono font-semibold text-fd-foreground/75">
          {primaryDownload.name}
        </span>
      )}
      {primaryDownloadSize && <span>{primaryDownloadSize}</span>}
      {giteeVersion && giteeVersion !== version && (
        <span>Gitee 国内镜像已同步 {giteeVersion}</span>
      )}
    </>
  );
}
