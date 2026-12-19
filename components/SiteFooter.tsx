import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { VisitCounter } from '@/components/VisitCounter';
import { WaveBars } from '@/components/WaveBars';
import { formatCount } from '@/lib/release-types';
import { getRepoStats } from '@/lib/repo-stats';
import { giteeUrl, githubUrl, qqGroup } from '@/lib/shared';

const columns = [
  {
    title: '用户手册',
    links: [
      { label: '下载与安装', href: '/docs/start/install' },
      { label: '首次启动与系统接入', href: '/docs/start/setup' },
      { label: '历史版本与下载', href: '/docs/versions' },
      { label: '音色试听', href: '/docs/features/preview' },
      { label: '风格指令与导演模式', href: '/docs/features/style' },
      { label: '沉浸式朗读', href: '/docs/features/immersive' },
    ],
  },
  {
    title: '供应商配置',
    links: [
      { label: '供应商总览', href: '/docs/providers' },
      { label: '微软 Azure', href: '/docs/providers/azure' },
      { label: '阿里云百炼', href: '/docs/providers/aliyun' },
      { label: '火山引擎', href: '/docs/providers/volcengine' },
      { label: '腾讯云', href: '/docs/providers/tencent' },
      { label: 'MiniMax', href: '/docs/providers/minimax' },
      { label: '小米 MiMo', href: '/docs/providers/xiaomi' },
      { label: 'OpenAI', href: '/docs/providers/openai' },
      { label: 'Google Gemini', href: '/docs/providers/google' },
      { label: 'Fish Audio', href: '/docs/providers/fishaudio' },
      { label: 'ElevenLabs', href: '/docs/providers/elevenlabs' },
      { label: '本地离线模型', href: '/docs/providers/local' },
    ],
  },
  {
    title: '帮助与项目',
    links: [
      { label: '常见问题', href: '/docs/help/faq' },
      { label: '故障排查', href: '/docs/help/troubleshooting' },
      { label: '关于 Talkify', href: '/docs/about' },
      { label: 'GitHub 仓库', href: githubUrl, external: true },
      { label: 'Gitee 镜像', href: giteeUrl, external: true },
    ],
  },
];

export async function SiteFooter() {
  const repoStats = await getRepoStats();
  return (
    <footer className="relative mt-16 border-t border-fd-primary/20 bg-fd-card/35 backdrop-blur-2xl sm:mt-24">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fd-primary/40 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,hsl(72_88%_72%_/_0.35),transparent_68%)] dark:bg-[radial-gradient(circle,hsl(76_65%_40%_/_0.18),transparent_68%)]" />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[1.15fr_1fr_1fr_1fr] lg:gap-10">
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fd-muted-foreground">
            把大模型的声音装进你的阅读软件。Android 系统级 TTS 引擎，开源、免费、可离线。
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-fd-border/80 bg-fd-background/60 px-3.5 py-2 text-xs text-fd-muted-foreground">
              <WaveBars count={5} className="h-3.5 gap-[2px] text-brand-olive dark:text-brand-lime" barClassName="w-[2px]" />
              QQ 交流群 {qqGroup}
            </div>
            {repoStats?.stars != null && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                title={
                  repoStats.forks != null
                    ? `GitHub 开源仓库 · Star ${formatCount(repoStats.stars)} · Fork ${formatCount(repoStats.forks)}`
                    : `GitHub 开源仓库 · Star ${formatCount(repoStats.stars)}`
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-fd-border/80 bg-fd-background/60 px-3.5 py-2 text-xs text-fd-muted-foreground transition hover:border-fd-primary/40 hover:text-fd-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-3.5 text-brand-olive dark:text-brand-lime" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.31l-5.8 3.05 1.11-6.46-4.7-4.58 6.49-.94L12 2.5z" />
                </svg>
                <span className="font-semibold tabular-nums text-fd-foreground">{formatCount(repoStats.stars)}</span>
                Stars
              </a>
            )}
          </div>
        </div>
        {columns.map((col, i) => (
          <div key={col.title} className={i === 2 ? 'col-span-2 sm:col-span-1' : ''}>
            <div className="text-sm font-semibold text-fd-foreground">{col.title}</div>
            <ul className="mt-4 grid gap-x-4 gap-y-2.5 sm:block sm:space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex py-0.5 text-sm text-fd-muted-foreground transition hover:text-fd-foreground"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="inline-flex py-0.5 text-sm text-fd-muted-foreground transition hover:text-fd-foreground"
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-fd-border/50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>代码以 MIT License 开源 · 第三方组件与模型许可见 NOTICE.md</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <VisitCounter />
            <span>用户手册 · 持续随版本更新</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
