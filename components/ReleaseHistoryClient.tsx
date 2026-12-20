'use client';

import { useGitee } from '@/lib/live-gitee';
import { fetchReleases } from '@/lib/live-release';
import { buildReleaseHistory, type GithubReleaseRaw } from '@/lib/release-data';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { giteeUrl, githubUrl } from '@/lib/shared';
import {
  ABI_SHORT_LABELS,
  formatBytes,
  formatCount,
  type ReleaseHistoryAsset,
  type ReleaseHistoryBlock,
  type ReleaseHistoryData,
  type ReleaseHistoryEntry,
} from '@/lib/release-types';

const INITIAL_VISIBLE = 6;

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0 4.2-4.2M12 15l-4.2-4.2M5 19.5h14" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3.5V6M16 3.5V6" />
    </svg>
  );
}

function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </svg>
  );
}

function ChevronIcon({ className, up }: { className?: string; up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className, up && 'rotate-180')} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** 轻量内联 Markdown：加粗、行内代码与 http(s) 链接；不渲染 HTML，避免注入风险 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b${tokenIndex}`} className="font-semibold text-fd-foreground">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c${tokenIndex}`}
          className="rounded-md bg-fd-muted/80 px-1 py-0.5 font-mono text-[0.84em] text-fd-foreground/90"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const label = link?.[1] ?? token;
      const href = link?.[2] ?? '';
      if (/^https?:\/\//i.test(href)) {
        nodes.push(
          <a
            key={`${keyPrefix}-a${tokenIndex}`}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-fd-primary underline decoration-dotted underline-offset-2 transition hover:decoration-solid"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(label);
      }
    }
    lastIndex = match.index + token.length;
    tokenIndex += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function ReleaseBlock({ block, index }: { block: ReleaseHistoryBlock; index: number }) {
  if (block.kind === 'heading') {
    return (
      <h4
        className={cn(
          'flex items-center gap-2 text-[0.82rem] font-bold tracking-wide text-fd-foreground',
          index > 0 && 'pt-2',
        )}
      >
        <span aria-hidden className="h-3 w-1 shrink-0 rounded-full bg-brand-olive dark:bg-brand-lime" />
        {renderInline(block.text, `h-${index}`)}
      </h4>
    );
  }

  if (block.kind === 'item') {
    return (
      <div className="flex gap-2">
        <span
          aria-hidden
          className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-brand-olive/55 dark:bg-brand-lime/55"
        />
        <span>{renderInline(block.text, `i-${index}`)}</span>
      </div>
    );
  }

  return (
    <p className="text-fd-muted-foreground">{renderInline(block.text, `p-${index}`)}</p>
  );
}

/** 文件名在版本号与架构之间优先换行，避免把 arm64-v8a 这类架构名拆得七零八落 */
function AssetFileName({ name }: { name: string }) {
  const parts = name.split('-');
  return (
    <span className="mt-0.5 block break-words font-mono text-[0.66rem] leading-snug text-fd-muted-foreground">
      {parts.length >= 3 ? (
        <>
          {parts.slice(0, 2).join('-')}-<wbr />
          {parts.slice(2).join('-')}
        </>
      ) : (
        name
      )}
    </span>
  );
}

function AssetButton({ asset }: { asset: ReleaseHistoryAsset }) {
  const fromGitee = asset.giteeUrl != null;
  const size = formatBytes(asset.size);
  const downloads = formatCount(asset.downloads);
  const primaryLabel = asset.abi ? ABI_SHORT_LABELS[asset.abi] : '历史通用包';

  return (
    <a
      href={asset.giteeUrl ?? asset.url}
      target="_blank"
      rel="noreferrer"
      title={`${fromGitee ? 'Gitee 国内线路' : 'GitHub 源站'} · ${asset.name}`}
      className="group flex items-center gap-3 rounded-2xl border border-fd-border/80 bg-fd-card/65 px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-olive/45 hover:bg-brand-lime-soft/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring dark:hover:border-brand-lime/40 dark:hover:bg-brand-lime/10"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-lime-soft text-brand-olive transition group-hover:bg-brand-olive group-hover:text-[hsl(68_60%_94%)] dark:bg-brand-lime/15 dark:text-brand-lime dark:group-hover:bg-brand-lime dark:group-hover:text-brand-ink">
        <DownloadIcon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="text-[0.82rem] font-bold text-fd-foreground">{primaryLabel}</span>
          {asset.abi && (
            <span className="font-mono text-[0.68rem] text-fd-muted-foreground">{asset.abi}</span>
          )}
        </span>
        <AssetFileName name={asset.name} />
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-[0.72rem] font-semibold tabular-nums text-fd-foreground/80">
          {size ?? '大小未知'}
        </span>
        <span className="mt-0.5 block text-[0.65rem] text-fd-muted-foreground">
          {fromGitee ? 'Gitee 国内' : 'GitHub'}
          {downloads != null ? ` · ${downloads} 次` : ''}
        </span>
      </span>
    </a>
  );
}

function ReleaseCard({
  entry,
  latest,
  order,
}: {
  entry: ReleaseHistoryEntry;
  latest: boolean;
  order: number;
}) {
  const anchor = `v${entry.version.replace(/[^\w]+/g, '-')}`;
  const downloads = formatCount(entry.totalDownloads);
  const multiAsset = entry.assets.length > 1;

  return (
    <article
      id={anchor}
      className={cn(
        'tf-surface relative scroll-mt-24 overflow-hidden rounded-3xl p-5 sm:p-6',
        latest && 'ring-1 ring-brand-olive/25 dark:ring-brand-lime/25',
      )}
    >
      {latest && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fd-primary/60 to-transparent"
        />
      )}

      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-extrabold tracking-tight text-fd-foreground sm:text-[1.35rem]">
              <a
                href={`#${anchor}`}
                className="font-mono transition hover:text-fd-primary"
                aria-label={`版本 ${entry.version} 的页面锚点`}
              >
                v{entry.version}
              </a>
            </h3>
            {latest && (
              <span className="rounded-full bg-brand-olive px-2 py-0.5 text-[0.65rem] font-bold text-[hsl(68_60%_94%)] dark:bg-brand-lime dark:text-brand-ink">
                最新版
              </span>
            )}
            {entry.mirroredOnGitee && (
              <span className="rounded-full border border-brand-olive/25 bg-brand-lime-soft/70 px-2 py-0.5 text-[0.65rem] font-semibold text-brand-olive dark:border-brand-lime/25 dark:bg-brand-lime/10 dark:text-brand-lime">
                Gitee 国内直链
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fd-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="size-3.5" />
              {entry.dateLabel ?? '发布日期未知'}
            </span>
            {downloads != null && (
              <span className="tabular-nums">本版本 GitHub 已下载 {downloads} 次</span>
            )}
            <span className="sr-only">第 {order} 个版本</span>
          </div>
        </div>

        <a
          href={entry.releaseUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-fd-border/80 bg-fd-background/60 px-3 text-xs font-medium text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground"
        >
          GitHub Release
          <ExternalIcon className="size-3" />
        </a>
      </header>

      {entry.blocks.length > 0 && (
        <div className="mt-4 space-y-1.5 text-[0.86rem] leading-relaxed text-fd-foreground/85 sm:text-[0.88rem]">
          {entry.blocks.map((block, index) => (
            <ReleaseBlock key={index} block={block} index={index} />
          ))}
        </div>
      )}

      {entry.assets.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-fd-border/70 bg-fd-background/55 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <span className="font-semibold text-fd-foreground/80">下载 v{entry.version} 安装包</span>
            <span className="text-fd-muted-foreground">
              {entry.mirroredOnGitee ? 'Gitee 国内直链优先，其余走 GitHub' : '由 GitHub Releases 源站提供'}
            </span>
          </div>
          <div className={cn('mt-3 grid gap-2', multiAsset && 'sm:grid-cols-2')}>
            {entry.assets.map((asset) => (
              <AssetButton key={asset.name} asset={asset} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-fd-border/80 px-4 py-3 text-xs text-fd-muted-foreground">
          该版本发布时未附带 APK 附件，请前往{' '}
          <a
            href={entry.releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-fd-primary underline decoration-dotted underline-offset-2"
          >
            GitHub Release
          </a>{' '}
          查看。
        </div>
      )}
    </article>
  );
}

async function refreshHistory(initial: ReleaseHistoryData, signal: AbortSignal) {
  const mirrors = new Map<string, Map<string, string>>();
  for (const entry of initial.entries) {
    const files = new Map<string, string>();
    for (const asset of entry.assets) {
      if (asset.giteeUrl) files.set(asset.name, asset.giteeUrl);
    }
    if (files.size) mirrors.set(entry.version, files);
  }

  const releases: GithubReleaseRaw[] = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetchReleases(`?per_page=100&page=${page}`, signal);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid release list');
    releases.push(...data);
    if (!response.headers.get('link')?.includes('rel="next"')) break;
  }
  return buildReleaseHistory(releases, mirrors);
}

export function ReleaseHistoryClient({ history: initial }: { history: ReleaseHistoryData }) {
  const [history, setHistory] = useState(initial);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    refreshHistory(initial, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && data.entries.length) setHistory(data);
      })
      .catch(() => {
        // 保留静态列表，避免部分分页失败导致历史版本丢失。
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [initial]);

  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const mirrors = useGitee()?.mirrors;
  const entries = useMemo(() => {
    if (!mirrors) return history.entries;
    return history.entries.map((entry) => {
      const files = mirrors.get(entry.version);
      const assets = entry.assets.map((asset) => ({
        ...asset,
        giteeUrl: files?.get(asset.name) ?? null,
      }));
      return { ...entry, assets, mirroredOnGitee: assets.some((asset) => asset.giteeUrl) };
    });
  }, [history.entries, mirrors]);
  const totalDownloads = history.totalDownloads;
  const giteeMirroredVersions = entries.filter((entry) => entry.mirroredOnGitee).length;

  const normalizedQuery = query.trim().toLowerCase();
  const searching = normalizedQuery.length > 0;

  const filtered = useMemo(() => {
    if (!normalizedQuery) return entries;
    return entries.filter((entry) => {
      const haystack = [
        entry.version,
        entry.tag,
        entry.dateLabel ?? '',
        ...entry.blocks.map((block) => block.text),
        ...entry.assets.map((asset) => asset.name),
      ]
        .join('\n')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [entries, normalizedQuery]);

  const visible = searching || expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const hiddenCount = filtered.length - visible.length;

  if (entries.length === 0) {
    return (
      <div className="not-prose tf-surface rounded-3xl p-6 text-center sm:p-10">
        <div className="text-base font-bold text-fd-foreground sm:text-lg">暂时无法获取历史版本列表</div>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fd-muted-foreground">
          未能读取 GitHub Releases 接口。可以直接前往发布页查看全部版本、更新说明与安装包。
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={`${githubUrl}/releases`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-olive px-4 text-sm font-semibold text-[hsl(68_60%_94%)] transition hover:-translate-y-0.5 dark:bg-brand-lime dark:text-brand-ink"
          >
            GitHub Releases
            <ExternalIcon className="size-3.5" />
          </a>
          <a
            href={`${giteeUrl}/releases`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-fd-border/80 bg-fd-background/60 px-4 text-sm font-medium text-fd-foreground transition hover:border-fd-primary/40"
          >
            Gitee 镜像发布页
            <ExternalIcon className="size-3.5" />
          </a>
        </div>
      </div>
    );
  }

  const latest = entries[0];
  const oldest = entries[entries.length - 1];
  const stats = [
    {
      label: '最新版本',
      value: `v${latest.version}`,
      sub: latest.dateLabel ? `发布于 ${latest.dateLabel}` : '当前线上最新版',
    },
    {
      label: '已发布版本',
      value: `${entries.length} 个`,
      sub: oldest.version !== latest.version ? `最早可追溯到 v${oldest.version}` : '首个正式发布',
    },
    {
      label: 'GitHub 累计下载',
      value: totalDownloads != null ? `${formatCount(totalDownloads)} 次` : '—',
      sub: '全部历史版本 APK 下载合计',
    },
    {
      label: 'Gitee 国内直链',
      value: `${giteeMirroredVersions} 个版本`,
      sub: '其余较早版本走 GitHub 源站',
    },
  ];

  return (
    <div className="not-prose space-y-4 sm:space-y-5">
      <section aria-label="历史版本概览" className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="tf-surface rounded-3xl px-4 py-4 sm:px-5">
            <div className="text-xs font-medium text-fd-muted-foreground">{stat.label}</div>
            <div className="mt-1.5 bg-gradient-to-br from-brand-olive via-[hsl(150_58%_34%)] to-[hsl(76_72%_40%)] bg-clip-text text-[1.35rem] font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-brand-lime dark:via-lime-200 dark:to-emerald-300">
              {stat.value}
            </div>
            <div className="mt-1 text-[0.7rem] leading-snug text-fd-muted-foreground sm:text-xs">{stat.sub}</div>
          </div>
        ))}
      </section>

      <div className="tf-surface flex flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
        <label className="relative block flex-1">
          <span className="sr-only">搜索历史版本</span>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索版本号或更新内容，如 1.1、沉浸式、供应商"
            className="h-10 w-full appearance-none rounded-full border border-fd-border/80 bg-fd-background/70 pl-10 pr-10 text-sm text-fd-foreground outline-none transition placeholder:text-fd-muted-foreground/75 focus:border-fd-primary/50 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清除搜索"
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-fd-muted-foreground transition hover:bg-fd-muted hover:text-fd-foreground"
            >
              <CloseIcon className="size-3.5" />
            </button>
          )}
        </label>
        <div className="flex items-center justify-between gap-3 px-2 text-xs text-fd-muted-foreground sm:justify-end sm:px-1">
          <span aria-live="polite" className="tabular-nums">
            {searching ? `找到 ${filtered.length} 个匹配版本` : `共 ${entries.length} 个版本，按版本号从新到旧排列`}
          </span>
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="space-y-3.5">
          {visible.map((entry) => (
            <ReleaseCard
              key={entry.tag}
              entry={entry}
              latest={entry.tag === latest.tag}
              order={entries.indexOf(entry) + 1}
            />
          ))}
        </div>
      ) : (
        <div className="tf-surface rounded-3xl px-6 py-10 text-center">
          <div className="text-sm font-semibold text-fd-foreground">
            没有匹配「{query.trim()}」的版本
          </div>
          <p className="mt-1 text-xs text-fd-muted-foreground">
            试试版本号（如 1.1）或更新内容里的关键词（如 沉浸式、供应商、音色）。
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 inline-flex h-9 items-center rounded-full border border-fd-border/80 bg-fd-background/60 px-4 text-xs font-semibold text-fd-foreground transition hover:border-fd-primary/40"
          >
            清除搜索
          </button>
        </div>
      )}

      {!searching && filtered.length > INITIAL_VISIBLE && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-fd-border/80 bg-fd-card/70 px-5 text-sm font-semibold text-fd-foreground transition hover:-translate-y-0.5 hover:border-fd-primary/40"
          >
            {expanded ? '收起早先版本' : `展开其余 ${hiddenCount} 个历史版本`}
            <ChevronIcon className="size-4" up={expanded} />
          </button>
          <span className="text-xs text-fd-muted-foreground">
            也可以直接搜索版本号或更新内容关键词
          </span>
        </div>
      )}
    </div>
  );
}
