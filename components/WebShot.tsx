'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * 桌面网页截图容器（带浏览器外框），用于控制台、开放平台等网页操作示意。
 * 图片放在 public/screenshots/ 下；尚未提供的截图会显示占位框并标出文件路径。
 */
export function WebShot({
  src,
  alt,
  caption,
  request,
  className,
}: {
  /** 相对 public 的路径，如 /screenshots/provider/key-aliyun.webp */
  src: string;
  alt: string;
  caption?: string;
  /** 占位时说明需要截取的内容 */
  request?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const url = `${base}${src}`;

  // 图片可能在 React 水合完成前就已加载失败，onError 不会再触发，需主动检查
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <figure className={cn('not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-sm', className)}>
      <div className="flex items-center gap-1.5 border-b border-fd-border bg-fd-muted/60 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <div className="ml-2 h-5 flex-1 rounded-md bg-fd-background/70" />
      </div>
      <div className="relative aspect-[16/10] w-full bg-fd-muted/40">
        {!failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={imgRef}
            src={url}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[repeating-linear-gradient(135deg,var(--color-fd-muted)_0_12px,var(--color-fd-background)_12px_24px)] px-8 text-center">
            <span className="grid size-11 place-items-center rounded-2xl bg-fd-background text-fd-muted-foreground shadow-sm">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="14" rx="2" />
                <path d="M8 21h8M12 18v3" />
              </svg>
            </span>
            <div className="text-sm font-semibold text-fd-foreground">截图待补充</div>
            {request && <p className="max-w-md text-xs leading-relaxed text-fd-muted-foreground">{request}</p>}
            <code className="rounded-md bg-fd-background px-2 py-1 text-[10px] text-fd-muted-foreground">
              public{src}
            </code>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="border-t border-fd-border px-4 py-2.5 text-xs leading-relaxed text-fd-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
