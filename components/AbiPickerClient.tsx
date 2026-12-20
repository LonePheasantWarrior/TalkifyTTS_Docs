'use client';

import { useRef, useState } from 'react';
import { useLiveRelease, refreshLatest } from '@/lib/live-release';
import { formatCount, primaryChannel, versionLabel, type ReleaseSnapshot } from '@/lib/release-types';
import {
  DEVICE_OPTIONS,
  DeviceOptionGrid,
  DownloadRouteDialog,
  RecommendedDownload,
  type DeviceOption,
} from '@/components/download-guide';

export function AbiPickerClient({ release: initial }: { release: ReleaseSnapshot }) {
  const release = useLiveRelease(initial);
  const [selectedId, setSelectedId] = useState(DEVICE_OPTIONS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selected: DeviceOption = DEVICE_OPTIONS.find((option) => option.id === selectedId) ?? DEVICE_OPTIONS[0];
  const version = versionLabel(primaryChannel(release)?.version);
  const totalDownloads = formatCount(release.githubTotalDownloads);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-3xl border border-fd-border bg-fd-card/70 tf-shadow-lift">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-fd-border/70 px-5 py-4 sm:px-6">
        <div>
          <div className="text-sm font-semibold text-fd-foreground">你的手机该下哪个包？</div>
          <div className="mt-1 text-xs text-fd-muted-foreground">点一下设备类型，直接看答案</div>
        </div>
        {(version || totalDownloads != null) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {version && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-olive/20 bg-brand-lime-soft/60 px-2.5 py-1 text-[0.68rem] font-semibold text-brand-olive dark:border-brand-lime/20 dark:bg-brand-lime/10 dark:text-brand-lime">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-olive/50 dark:bg-brand-lime/50" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-brand-olive dark:bg-brand-lime" />
                </span>
                最新版 {version}
              </span>
            )}
            {totalDownloads != null && (
              <span className="rounded-full border border-fd-border/70 bg-fd-background/60 px-2.5 py-1 text-[0.68rem] font-medium text-fd-muted-foreground">
                GitHub 累计下载 {totalDownloads} 次
              </span>
            )}
          </div>
        )}
      </div>

      <DeviceOptionGrid selectedId={selectedId} onSelect={setSelectedId} className="p-4 sm:p-5" />

      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        <RecommendedDownload
          release={release}
          selected={selected}
          triggerRef={triggerRef}
          onOpenRoutes={() => {
            refreshLatest();
            setModalOpen(true);
          }}
        />
      </div>

      <DownloadRouteDialog
        open={modalOpen}
        release={release}
        selected={selected}
        onClose={() => setModalOpen(false)}
        returnFocusRef={triggerRef}
      />
    </div>
  );
}
