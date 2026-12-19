'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { giteeUrl, githubUrl } from '@/lib/shared';
import { cn } from '@/lib/cn';

const navLinks = [
  { href: '/docs', label: '用户手册' },
  { href: '/docs/start/install', label: '下载安装' },
  { href: '/docs/features/immersive', label: '沉浸式朗读' },
  { href: '/docs/providers', label: '供应商' },
  { href: '/docs/versions', label: '历史版本' },
  { href: '/docs/help/faq', label: '常见问题' },
];

function isActive(pathname: string, href: string) {
  if (href === '/docs') return pathname === '/docs' || pathname === '/docs/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="tf-glass-strong sticky top-0 z-50 border-b border-fd-primary/20 shadow-[0_12px_36px_-22px_var(--tf-shadow-color)]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-fd-primary/45 to-transparent" />
      <div
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-3 min-[360px]:px-5 sm:px-8"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <Link href="/" className="shrink-0" aria-label="Talkify 首页">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="主导航">
          {navLinks.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-[0.92rem] font-medium transition',
                  active
                    ? 'bg-fd-accent text-fd-accent-foreground'
                    : 'text-fd-muted-foreground hover:bg-fd-muted hover:text-fd-foreground',
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={giteeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center rounded-full border border-fd-border/80 bg-fd-background/50 px-3.5 text-sm font-medium text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground sm:inline-flex"
          >
            Gitee
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-fd-border/80 bg-fd-background/50 px-3.5 text-sm font-medium text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground sm:inline-flex"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub
          </a>
          <ThemeSwitch mode="light-dark-system" aria-label="外观" role="group" />
          <button
            type="button"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full border border-fd-border/80 bg-fd-background/50 text-fd-foreground transition active:scale-95 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label="关闭菜单"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] bg-fd-overlay/45 backdrop-blur-[2px] lg:hidden"
          />
          <div
            id="mobile-nav"
            className="relative z-10 animate-[tf-menu-in_0.22s_cubic-bezier(0.22,1,0.36,1)_both] border-t border-fd-border/55 tf-glass-strong lg:hidden"
          >
            <nav className="mx-auto grid max-w-6xl gap-1 px-5 pb-5 pt-3 sm:px-8" aria-label="移动端导航">
              {navLinks.map((l) => {
                const active = isActive(pathname, l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center justify-between rounded-2xl px-4 text-[0.95rem] font-medium transition',
                      active
                        ? 'bg-fd-accent text-fd-accent-foreground'
                        : 'text-fd-foreground/85 hover:bg-fd-muted',
                    )}
                  >
                    {l.label}
                    <span className="text-fd-muted-foreground/60">→</span>
                  </Link>
                );
              })}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center justify-center rounded-2xl border border-fd-border/80 bg-fd-background/50 px-3 text-center text-sm font-medium text-fd-foreground"
                >
                  GitHub
                </a>
                <a
                  href={giteeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center justify-center rounded-2xl border border-fd-border/80 bg-fd-background/50 px-3 text-center text-sm font-medium text-fd-foreground"
                >
                  Gitee 镜像
                </a>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
