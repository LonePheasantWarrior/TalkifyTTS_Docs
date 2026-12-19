'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { giteeUrl, githubUrl } from '@/lib/shared';
import {
  findAsset,
  formatBytes,
  formatCount,
  primaryChannel,
  versionLabel,
  type AbiKey,
  type ReleaseChannel,
  type ReleaseSnapshot,
  type ReleaseSource,
} from '@/lib/release-types';

export type DeviceOption = {
  id: string;
  abi: AbiKey;
  label: string;
  hint: string;
  detail: string;
};

/** 设备类型选项：文档页的安装包选择器与首页下载引导共用同一份数据 */
export const DEVICE_OPTIONS: DeviceOption[] = [
  {
    id: 'modern',
    abi: 'arm64-v8a',
    label: '主流手机',
    hint: '2018 年后的绝大多数机型',
    detail: '目前绝大多数在售 Android 手机都使用 64 位处理器，优先选择这个版本。',
  },
  {
    id: 'legacy',
    abi: 'armeabi-v7a',
    label: '老旧 32 位手机',
    hint: '较早的 32 位设备',
    detail: '适用于仍在使用的 32 位旧机型。如果不确定手机是不是 32 位，直接选通用版更稳。',
  },
  {
    id: 'emulator',
    abi: 'x86_64',
    label: '电脑模拟器',
    hint: 'x86_64 Android 模拟器',
    detail: '面向电脑上的 x86_64 架构 Android 模拟器；真机请勿选择此项。',
  },
  {
    id: 'universal',
    abi: 'universal',
    label: '不确定',
    hint: '通用安装包，体积更大',
    detail: '包含 arm64-v8a、armeabi-v7a 和 x86_64 三种架构，适合不确定设备架构时下载。',
  },
];

/** 下载线路：Gitee 国内优先，GitHub 国际备用 */
export const DOWNLOAD_ROUTES: Array<{
  source: ReleaseSource;
  name: string;
  desc: string;
  badge: string | null;
}> = [
  {
    source: 'gitee',
    name: 'Gitee · 国内路线',
    desc: '国内直连，下载通常更快',
    badge: '国内推荐',
  },
  {
    source: 'github',
    name: 'GitHub · 国际路线',
    desc: '海外网络，或习惯使用 GitHub 的用户',
    badge: null,
  },
];

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0 4.2-4.2M12 15l-4.2-4.2M5 19.5h14" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 3 5.5 13.2h5L10 21l8-10.4h-5.2L13 3Z" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.6 3.8 5.6 3.8 8.5s-1.2 5.9-3.8 8.5c-2.6-2.6-3.8-5.6-3.8-8.5S9.4 6.1 12 3.5Z" />
    </svg>
  );
}

function routeReleaseUrl(source: ReleaseSource, channel: ReleaseChannel | null): string {
  if (channel) return channel.releaseUrl;
  return source === 'gitee' ? `${giteeUrl}/releases` : `${githubUrl}/releases`;
}

/** 选择某个 ABI 后，推荐卡片优先取 GitHub，缺失时回退另一平台 */
export function resolveRecommended(release: ReleaseSnapshot, abi: AbiKey) {
  const primary = primaryChannel(release);
  const secondary = primary === release.github ? release.gitee : release.github;
  const channel = findAsset(primary, abi) ? primary : findAsset(secondary, abi) ? secondary : primary;
  return { channel, asset: findAsset(channel, abi) };
}

export function DeviceOptionGrid({
  selectedId,
  onSelect,
  className,
  compact,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('grid gap-2', compact ? 'grid-cols-2' : 'sm:grid-cols-2', className)} role="group" aria-label="选择设备类型">
      {DEVICE_OPTIONS.map((option) => {
        const active = selectedId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            aria-pressed={active}
            className={cn(
              'cursor-pointer rounded-2xl border px-4 text-left transition',
              compact ? 'py-2.5' : 'py-3',
              active
                ? 'border-brand-olive/60 bg-brand-lime-soft/70 dark:border-brand-lime/50 dark:bg-brand-lime/10'
                : 'border-fd-border bg-fd-background/70 hover:border-fd-primary/40 hover:bg-fd-muted/60',
            )}
          >
            <span className="flex items-center justify-between gap-2">
              <span className={cn('font-semibold text-fd-foreground', compact ? 'text-[0.82rem]' : 'text-sm')}>
                {option.label}
              </span>
              <span
                className={cn(
                  'size-4 shrink-0 rounded-full border transition',
                  active
                    ? 'border-brand-olive bg-brand-olive dark:border-brand-lime dark:bg-brand-lime'
                    : 'border-fd-border',
                )}
              />
            </span>
            <span className={cn('mt-0.5 block text-fd-muted-foreground', compact ? 'text-[0.68rem]' : 'text-xs')}>
              {option.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function RecommendedDownload({
  release,
  selected,
  triggerRef,
  onOpenRoutes,
  dense,
}: {
  release: ReleaseSnapshot;
  selected: DeviceOption;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onOpenRoutes: () => void;
  dense?: boolean;
}) {
  const primary = primaryChannel(release);
  const { channel, asset } = resolveRecommended(release, selected.abi);

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl bg-fd-background/90 p-4 ring-1 ring-fd-border/70 sm:flex-row sm:items-center sm:justify-between',
        dense && 'p-3.5',
      )}
    >
      <div className="min-w-0">
        <div className="text-xs font-medium text-fd-muted-foreground">推荐下载</div>

        {asset && channel ? (
          <>
            <button
              ref={triggerRef}
              type="button"
              onClick={onOpenRoutes}
              aria-haspopup="dialog"
              className="group mt-1.5 inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-xl border border-brand-olive/25 bg-brand-lime-soft/80 py-1.5 pl-2.5 pr-3 text-left transition hover:-translate-y-0.5 hover:border-brand-olive/50 hover:bg-brand-lime-soft hover:shadow-[0_10px_24px_-14px_var(--tf-glow)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-olive dark:border-brand-lime/25 dark:bg-brand-lime/15 dark:hover:border-brand-lime/50 dark:hover:bg-brand-lime/20 dark:focus-visible:outline-brand-lime"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-brand-olive text-[hsl(68_60%_94%)] dark:bg-brand-lime dark:text-brand-ink">
                <DownloadIcon className="size-3.5" />
              </span>
              <span className="min-w-0 break-all font-mono text-[0.8rem] font-bold leading-snug text-brand-ink sm:text-[0.84rem] dark:text-brand-lime">
                {asset.name}
              </span>
              <ChevronDownIcon className="size-3.5 shrink-0 text-brand-olive/60 transition group-hover:translate-y-0.5 dark:text-brand-lime/60" />
            </button>

            <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem] text-fd-muted-foreground">
              <span className="font-semibold text-brand-olive dark:text-brand-lime">点击文件名选线路下载</span>
              {versionLabel(channel.version) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{versionLabel(channel.version)}</span>
                </>
              )}
              {formatBytes(asset.size) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatBytes(asset.size)}</span>
                </>
              )}
              {asset.downloads != null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>GitHub 已下载 {formatCount(asset.downloads)} 次</span>
                </>
              )}
            </div>
            {!dense && <p className="mt-2 max-w-xl text-xs leading-relaxed text-fd-muted-foreground">{selected.detail}</p>}
          </>
        ) : (
          <>
            <div className="mt-1 text-sm font-semibold text-fd-foreground">
              {primary ? `当前版本未提供 ${selected.abi} 安装包` : '暂时无法获取发布信息'}
            </div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-fd-muted-foreground">
              {primary
                ? '可以在发布页查看全部产物，或换一个设备类型。'
                : `可以直接前往发布页，选择 ${selected.abi} 安装包下载。`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={primary?.releaseUrl ?? `${githubUrl}/releases/latest`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-olive/25 bg-brand-lime-soft/70 px-3 py-1.5 text-xs font-semibold text-brand-olive transition hover:border-brand-olive/45 dark:border-brand-lime/25 dark:bg-brand-lime/10 dark:text-brand-lime"
              >
                GitHub Releases ↗
              </a>
              <a
                href={release.gitee?.releaseUrl ?? `${giteeUrl}/releases`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-fd-border bg-fd-background/70 px-3 py-1.5 text-xs font-semibold text-fd-foreground transition hover:border-fd-primary/40"
              >
                Gitee Releases ↗
              </a>
            </div>
          </>
        )}
      </div>

      <div className="shrink-0 self-start rounded-xl bg-[#171a10] px-3 py-2 text-center font-mono text-[0.7rem] leading-tight text-brand-lime sm:self-center">
        {selected.abi}
      </div>
    </div>
  );
}

/** 两条下载线路的列表（Gitee / GitHub），文档弹窗与首页引导弹窗共用 */
export function DownloadRouteList({
  release,
  abi,
  onNavigate,
}: {
  release: ReleaseSnapshot;
  abi: AbiKey;
  onNavigate?: () => void;
}) {
  const routes = useMemo(
    () =>
      DOWNLOAD_ROUTES.map((route) => {
        const channel = release[route.source];
        return { route, channel, asset: findAsset(channel, abi) };
      }),
    [release, abi],
  );

  return (
    <div className="grid gap-3">
      {routes.map(({ route, channel, asset }) => {
        const routeVersion = versionLabel(channel?.version);
        const size = formatBytes(asset?.size);
        const downloads = formatCount(asset?.downloads);

        if (!asset) {
          const unavailable = channel
            ? `${routeVersion ?? '当前版本'} 未提供 ${abi} 安装包`
            : '暂时无法获取该线路的发布信息';

          return (
            <div key={route.source} className="rounded-2xl border border-dashed border-fd-border/80 bg-fd-muted/25 p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <span
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-2xl opacity-60',
                    route.source === 'gitee'
                      ? 'bg-brand-olive text-[hsl(68_60%_94%)] dark:bg-brand-lime dark:text-brand-ink'
                      : 'bg-[#171a10] text-brand-lime',
                  )}
                >
                  {route.source === 'gitee' ? <BoltIcon className="size-5" /> : <GlobeIcon className="size-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-fd-foreground/80">{route.name}</div>
                  <div className="mt-0.5 text-xs text-fd-muted-foreground">{route.desc}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-fd-muted-foreground">
                    <span>{unavailable}</span>
                    <a
                      href={routeReleaseUrl(route.source, channel)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-brand-olive underline decoration-dotted underline-offset-2 transition hover:decoration-solid dark:text-brand-lime"
                    >
                      前往 Releases 查看 →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <a
            key={route.source}
            href={asset.url}
            target="_blank"
            rel="noreferrer"
            onClick={onNavigate}
            className="group flex items-start gap-3.5 rounded-2xl border border-fd-border/80 bg-fd-background/70 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-brand-olive/45 hover:bg-brand-lime-soft/35 hover:shadow-[0_16px_34px_-24px_var(--tf-shadow-color)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:p-5 dark:hover:border-brand-lime/40 dark:hover:bg-brand-lime/10"
          >
            <span
              className={cn(
                'grid size-11 shrink-0 place-items-center rounded-2xl',
                route.source === 'gitee'
                  ? 'bg-brand-olive text-[hsl(68_60%_94%)] dark:bg-brand-lime dark:text-brand-ink'
                  : 'bg-[#171a10] text-brand-lime',
              )}
            >
              {route.source === 'gitee' ? <BoltIcon className="size-5" /> : <GlobeIcon className="size-5" />}
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-bold text-fd-foreground">{route.name}</span>
                {route.badge && (
                  <span className="rounded-full bg-brand-lime-soft px-2 py-0.5 text-[0.62rem] font-bold text-brand-olive dark:bg-brand-lime/15 dark:text-brand-lime">
                    {route.badge}
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-xs text-fd-muted-foreground">{route.desc}</span>
              <span className="mt-2 block break-all font-mono text-[0.74rem] font-semibold leading-relaxed text-fd-foreground/85">
                {asset.name}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem] text-fd-muted-foreground">
                {routeVersion && <span>{routeVersion}</span>}
                {routeVersion && size && <span aria-hidden="true">·</span>}
                {size && <span>{size}</span>}
                {downloads != null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>已下载 {downloads} 次</span>
                  </>
                )}
              </span>
            </span>

            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-fd-border/80 bg-fd-card text-fd-muted-foreground transition group-hover:border-brand-olive/40 group-hover:bg-brand-olive group-hover:text-[hsl(68_60%_94%)] dark:group-hover:bg-brand-lime dark:group-hover:text-brand-ink">
              <DownloadIcon className="size-4" />
            </span>
          </a>
        );
      })}
    </div>
  );
}

/**
 * 通用下载弹窗外壳：底部对齐（手机）/ 居中（桌面），带遮罩、Escape、焦点锁定与焦点归还。
 * children 接收 close 回调，供内部按钮关闭弹窗。
 */
export function DownloadModal({
  open,
  onClose,
  returnFocusRef,
  title,
  subtitle,
  leading,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
  title: string;
  subtitle?: ReactNode;
  leading?: ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  footer?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current || !panelRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panelRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [open, close, returnFocusRef]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-end justify-center sm:items-center sm:p-6"
      onClick={(event) => {
        if (!panelRef.current?.contains(event.target as Node)) close();
      }}
    >
      <div className="tf-modal-overlay absolute inset-0 z-0 bg-[hsl(84_30%_8%_/_0.5)] backdrop-blur-[6px]" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tf-download-modal-title"
        tabIndex={-1}
        className="tf-modal-panel relative z-10 flex max-h-[min(90dvh,48rem)] w-full max-w-[34rem] flex-col overflow-hidden rounded-t-[1.75rem] border border-fd-border/80 bg-fd-card/95 text-fd-card-foreground shadow-[0_-24px_70px_-30px_var(--tf-shadow-color)] outline-none backdrop-blur-2xl sm:rounded-[1.75rem] sm:shadow-[0_32px_90px_-34px_var(--tf-shadow-color)]"
      >
        <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-fd-muted-foreground">
              <span className="size-1.5 rounded-full bg-brand-olive dark:bg-brand-lime" />
              下载 Talkify
            </div>
            <h2 id="tf-download-modal-title" className="mt-1.5 text-lg font-extrabold tracking-tight text-fd-foreground sm:text-xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 break-all font-mono text-[0.76rem] font-semibold leading-relaxed text-brand-olive sm:text-[0.8rem] dark:text-brand-lime">
                {subtitle}
              </p>
            )}
            {leading}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="关闭下载选择"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-fd-border/75 bg-fd-background/70 text-fd-muted-foreground transition hover:border-fd-primary/40 hover:bg-fd-muted hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div
        className="overflow-y-auto overscroll-contain px-4 pb-5 sm:px-6"
        style={{ paddingBottom: footer ? undefined : 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
          {typeof children === 'function' ? children(close) : children}
        </div>

        {footer && (
          <div
            className="border-t border-fd-border/70 bg-fd-muted/20 px-5 pt-3.5 text-[0.7rem] leading-relaxed text-fd-muted-foreground sm:px-7"
            style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** 文档页：点击推荐文件名后弹出线路选择 */
export function DownloadRouteDialog({
  open,
  release,
  selected,
  onClose,
  returnFocusRef,
}: {
  open: boolean;
  release: ReleaseSnapshot;
  selected: DeviceOption;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { asset: cardAsset } = resolveRecommended(release, selected.abi);
  const version = versionLabel(primaryChannel(release)?.version);
  const versionMismatch =
    release.github && release.gitee && release.github.version !== release.gitee.version;

  return (
    <DownloadModal
      open={open}
      onClose={onClose}
      returnFocusRef={returnFocusRef}
      title="选择下载线路"
      subtitle={cardAsset?.name ?? selected.abi}
      footer={
        <>
          点击任一线路即开始下载 APK；下载次数为 GitHub 平台公开统计（Gitee 暂未提供）。
          {version && <span className="sr-only">最新版本 {version}</span>}
        </>
      }
    >
      {(close) => (
        <>
          <DownloadRouteList release={release} abi={selected.abi} onNavigate={close} />
          {versionMismatch && release.github && release.gitee && (
            <p className="mt-3 rounded-xl bg-fd-muted/40 px-3.5 py-2.5 text-[0.72rem] leading-relaxed text-fd-muted-foreground">
              Gitee 当前同步到 {versionLabel(release.gitee.version)}，GitHub 最新为{' '}
              {versionLabel(release.github.version)}，想用最新版本请选 GitHub 线路。
            </p>
          )}
        </>
      )}
    </DownloadModal>
  );
}

/**
 * 首页下载引导弹窗：一步选设备类型、一步选下载线路。
 * 复用文档页同一套设备选项与线路数据。
 */
export function DownloadGuideDialog({
  open,
  release,
  onClose,
  returnFocusRef,
}: {
  open: boolean;
  release: ReleaseSnapshot;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const [selectedId, setSelectedId] = useState(DEVICE_OPTIONS[0].id);
  const selected = DEVICE_OPTIONS.find((option) => option.id === selectedId) ?? DEVICE_OPTIONS[0];
  const version = versionLabel(primaryChannel(release)?.version);
  const totalDownloads = formatCount(release.githubTotalDownloads);
  const { asset } = resolveRecommended(release, selected.abi);

  return (
    <DownloadModal
      open={open}
      onClose={onClose}
      returnFocusRef={returnFocusRef}
      title="选择设备与下载线路"
      subtitle={asset?.name ?? selected.abi}
      footer="点击线路即开始下载 APK；下载次数为 GitHub 平台公开统计（Gitee 暂未提供）。"
    >
      {(close) => (
        <div className="grid gap-4">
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

          <div>
            <div className="mb-2 text-xs font-semibold text-fd-foreground">1. 你的手机是哪一类？</div>
            <DeviceOptionGrid selectedId={selectedId} onSelect={setSelectedId} compact />
            <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">{selected.detail}</p>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-fd-foreground">2. 选择下载线路</div>
            <DownloadRouteList release={release} abi={selected.abi} onNavigate={close} />
          </div>
        </div>
      )}
    </DownloadModal>
  );
}
