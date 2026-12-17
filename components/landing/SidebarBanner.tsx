import Link from 'next/link';
import { WaveBars } from '@/components/WaveBars';

export function SidebarBanner() {
  return (
    <Link
      href="/"
      className="group relative block overflow-hidden rounded-2xl border border-fd-border/70 bg-gradient-to-br from-brand-lime-soft/90 via-fd-card to-fd-background p-4 transition hover:border-fd-primary/35 dark:from-[hsl(84_30%_16%)] dark:via-fd-card dark:to-fd-background"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[0.95rem] font-bold tracking-tight text-fd-foreground">Talkify 用户手册</div>
          <div className="mt-1 text-xs text-fd-muted-foreground">把大模型声音装进阅读软件</div>
        </div>
        <WaveBars
          count={5}
          className="h-8 shrink-0 gap-[3px] text-brand-olive dark:text-brand-lime"
          barClassName="w-[3px]"
        />
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-fd-primary">
        返回首页
        <span className="transition group-hover:translate-x-0.5">→</span>
      </div>
    </Link>
  );
}
