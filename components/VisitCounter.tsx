'use client';

import { useEffect, useRef, useState } from 'react';
import { formatCount } from '@/lib/release-types';

/**
 * 首页页脚的全站访问量。
 *
 * GitHub Pages 是纯静态托管，没有可用的公共访问统计；这里直接向不蒜子（busuanzi）
 * 发一个最小 JSONP 请求取回 site_pv / site_uv，不引入它的整份第三方脚本。
 *
 * 性能与体验约束：
 * - 只有页脚接近视口时才请求（IntersectionObserver），不阻塞首屏；
 * - 同一页面生命周期内共享一次请求，Next 客户端路由来回切换不会重复计数；
 * - 固定占位宽度避免布局抖动，请求失败或本机预览时整项静默隐藏。
 */

type VisitStats = { pv: number; uv: number | null };

const ENDPOINT = 'https://busuanzi.ibruce.info/busuanzi';
const REQUEST_TIMEOUT_MS = 8000;

let cachedStats: VisitStats | null = null;
let pendingRequest: Promise<VisitStats> | null = null;

function canCountHere(): boolean {
  if (process.env.NODE_ENV !== 'production') return false;
  const { protocol, hostname } = window.location;
  if (protocol === 'file:') return false;
  return !(
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local')
  );
}

function requestStats(): Promise<VisitStats> {
  if (cachedStats) return Promise.resolve(cachedStats);
  pendingRequest ??= loadStats().then(
    (stats) => {
      cachedStats = stats;
      pendingRequest = null;
      return stats;
    },
    (error) => {
      pendingRequest = null;
      throw error;
    },
  );
  return pendingRequest;
}

function loadStats(): Promise<VisitStats> {
  return new Promise((resolve, reject) => {
    const callbackName = `__tfVisits_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const globals = window as unknown as Record<string, unknown>;
    const script = document.createElement('script');
    let settled = false;
    let timer = 0;

    const cleanup = () => {
      window.clearTimeout(timer);
      delete globals[callbackName];
      script.remove();
    };
    const settle = (action: () => void) => {
      if (settled) return;
      settled = true;
      cleanup();
      action();
    };

    // 服务端返回：try{ <callback>({ site_pv, site_uv, ... }); }catch(e){}
    globals[callbackName] = (payload: unknown) => {
      const data = payload as { site_pv?: unknown; site_uv?: unknown } | null;
      const pv = Number(data?.site_pv);
      const uv = Number(data?.site_uv);
      if (!data || !Number.isFinite(pv) || pv < 0) {
        settle(() => reject(new Error('invalid visit payload')));
        return;
      }
      settle(() =>
        resolve({
          pv: Math.round(pv),
          uv: Number.isFinite(uv) && uv >= 0 ? Math.round(uv) : null,
        }),
      );
    };

    timer = window.setTimeout(() => settle(() => reject(new Error('visit request timeout'))), REQUEST_TIMEOUT_MS);
    script.onerror = () => settle(() => reject(new Error('visit request failed')));
    script.async = true;
    script.referrerPolicy = 'no-referrer-when-downgrade';
    script.src = `${ENDPOINT}?jsonpCallback=${encodeURIComponent(callbackName)}`;
    document.head.appendChild(script);
  });
}

export function VisitCounter() {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (cachedStats) {
      setStats(cachedStats);
      return;
    }
    if (!canCountHere()) {
      setFailed(true);
      return;
    }

    const anchor = anchorRef.current;
    if (!anchor) return;

    let cancelled = false;
    let started = false;
    let observer: IntersectionObserver | null = null;

    const run = () => {
      if (started) return;
      started = true;
      observer?.disconnect();
      observer = null;
      requestStats().then(
        (next) => {
          if (!cancelled) setStats(next);
        },
        () => {
          if (!cancelled) setFailed(true);
        },
      );
    };

    if (typeof IntersectionObserver === 'undefined') {
      run();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) run();
        },
        { rootMargin: '240px 0px' },
      );
      observer.observe(anchor);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, []);

  if (failed) return null;

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
        title="全站累计访问量（PV）与访客数（UV）· 不蒜子统计"
      >
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-brand-olive dark:text-brand-lime" fill="currentColor" aria-hidden="true">
          <rect x="3" y="11" width="4" height="9" rx="2" />
          <rect x="10" y="5" width="4" height="15" rx="2" />
          <rect x="17" y="8" width="4" height="12" rx="2" />
        </svg>
        <span>总访问量</span>
        <span className="min-w-[2.5ch] text-center font-semibold text-fd-foreground">
          {stats ? formatCount(stats.pv) : '—'}
        </span>
        {stats?.uv != null && (
          <span className="hidden min-[420px]:inline">
            <span className="mx-1.5 text-fd-border">/</span>
            访客 {formatCount(stats.uv)}
          </span>
        )}
      </span>
      <span aria-hidden className="hidden h-3 w-px bg-fd-border sm:inline-block" />
    </>
  );
}
