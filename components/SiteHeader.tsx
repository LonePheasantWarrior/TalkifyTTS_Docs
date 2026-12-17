'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { giteeUrl, githubUrl } from '@/lib/shared';

const navLinks = [
  { href: '/docs', label: '用户手册' },
  { href: '/docs/start/install', label: '下载安装' },
  { href: '/docs/features/immersive', label: '沉浸式朗读' },
  { href: '/docs/providers', label: '供应商' },
  { href: '/docs/help/faq', label: '常见问题' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 tf-glass border-b border-fd-border/60">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="Talkify 首页">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-1.5 text-[0.92rem] font-medium text-fd-muted-foreground transition hover:bg-fd-muted hover:text-fd-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={giteeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex h-9 items-center rounded-full border border-fd-border px-3.5 text-sm font-medium text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground"
          >
            Gitee
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-fd-border px-3.5 text-sm font-medium text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub
          </a>
          <ThemeToggle />
          <button
            type="button"
            aria-label="打开菜单"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full border border-fd-border text-fd-foreground lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-fd-border/60 tf-glass lg:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1 px-5 py-4 sm:px-8">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[0.95rem] font-medium text-fd-foreground/85 transition hover:bg-fd-muted"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <a href={githubUrl} target="_blank" rel="noreferrer" className="flex-1 rounded-xl border border-fd-border px-3 py-2 text-center text-sm font-medium">
                GitHub
              </a>
              <a href={giteeUrl} target="_blank" rel="noreferrer" className="flex-1 rounded-xl border border-fd-border px-3 py-2 text-center text-sm font-medium">
                Gitee
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
