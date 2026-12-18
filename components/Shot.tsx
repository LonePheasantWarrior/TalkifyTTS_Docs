'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * 手机截图容器。
 * 图片放在 public/screenshots/ 下；尚未提供的截图会显示同尺寸的占位框，
 * 并标出需要补充的文件路径，方便后续直接替换。
 */
export function Shot({
  src,
  alt,
  caption,
  request,
  className,
  size = 'md',
}: {
  /** 相对 public 的路径，如 /screenshots/app/home.webp */
  src: string;
  alt: string;
  caption?: string;
  /** 占位时说明需要截取的内容 */
  request?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const url = `${base}${src}`;
  const widths = { sm: 'max-w-[220px]', md: 'max-w-[270px]', lg: 'max-w-[320px]' } as const;

  // 图片可能在 React 水合完成前就已加载失败，onError 不会再触发，需主动检查
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <figure className={cn('not-prose mx-auto flex flex-col items-center', widths[size], className)}>
      <div className="relative w-full">
        <div className="pointer-events-none absolute -inset-8 -z-10 rounded-[3.6rem] bg-[conic-gradient(from_140deg,hsl(72_92%_68%_/_0.8),hsl(36_96%_78%_/_0.68),hsl(158_80%_68%_/_0.68),hsl(195_82%_74%_/_0.55),hsl(72_92%_68%_/_0.8))] opacity-75 blur-2xl animate-tf-blob dark:opacity-30" />
        <div className="rounded-[2.5rem] border border-white/25 bg-[#171a10] p-[7px] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_36px_70px_-32px_rgba(35,39,15,0.65),0_0_0_1px_rgba(120,145,60,0.25)] dark:border-white/15">
          <div className="relative aspect-[9/19] overflow-hidden rounded-[2.05rem] bg-fd-card">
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
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,var(--color-fd-muted)_0_12px,var(--color-fd-background)_12px_24px)] px-6 text-center">
                <span className="grid size-11 place-items-center rounded-2xl bg-fd-background text-fd-muted-foreground shadow-sm">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8a2 2 0 0 1 2-2h1.5l1-1.5h7L16.5 6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                    <circle cx="12" cy="12.5" r="3.2" />
                  </svg>
                </span>
                <div className="text-sm font-semibold text-fd-foreground">截图待补充</div>
                {request && <p className="text-xs leading-relaxed text-fd-muted-foreground">{request}</p>}
                <code className="rounded-md bg-fd-background px-2 py-1 text-[10px] text-fd-muted-foreground">
                  public{src}
                </code>
              </div>
            )}
            {/* 顶部灵动岛装饰 */}
            <div className="pointer-events-none absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-black/85" />
          </div>
        </div>
      </div>
      {caption && (
        <figcaption className="mt-4 text-center text-xs leading-relaxed text-fd-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
