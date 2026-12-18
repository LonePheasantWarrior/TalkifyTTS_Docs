'use client';

import { useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { DownloadGuideDialog } from '@/components/download-guide';
import type { ReleaseSnapshot } from '@/lib/release-types';

/**
 * 首页「下载 APK」按钮：点击后打开与文档页同源的下载引导弹窗（选设备类型 → 选线路）。
 * 触发按钮的样式由 className 传入，children 自定义内容。
 */
export function HomeDownloadButton({
  release,
  className,
  children,
  ariaLabel,
}: {
  release: ReleaseSnapshot;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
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
