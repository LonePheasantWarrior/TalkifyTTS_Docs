import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { giteeUrl, githubUrl, qqGroup } from '@/lib/shared';

const columns = [
  {
    title: '用户手册',
    links: [
      { label: '下载与安装', href: '/docs/start/install' },
      { label: '首次启动与系统接入', href: '/docs/start/setup' },
      { label: '音色试听与风格指令', href: '/docs/features/style' },
      { label: '沉浸式朗读', href: '/docs/features/immersive' },
      { label: '本地离线模型', href: '/docs/features/local' },
    ],
  },
  {
    title: '供应商',
    links: [
      { label: '供应商总览', href: '/docs/providers' },
      { label: 'Azure（免 Key）', href: '/docs/providers/azure' },
      { label: 'OpenAI 与兼容平台', href: '/docs/providers/openai' },
      { label: 'Google Gemini', href: '/docs/providers/google' },
      { label: '国产云端模型', href: '/docs/providers/domestic' },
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

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-fd-border/70 bg-fd-card/50">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fd-muted-foreground">
            把大模型的声音装进你的阅读软件。Android 系统级 TTS 引擎，开源、免费、可离线。
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-fd-border px-3 py-1.5 text-xs text-fd-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand-olive dark:bg-brand-lime" />
            QQ 交流群 {qqGroup}
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <div className="text-sm font-semibold text-fd-foreground">{col.title}</div>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-fd-muted-foreground transition hover:text-fd-foreground"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link
                      href={l.href}
                      className="text-sm text-fd-muted-foreground transition hover:text-fd-foreground"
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
      <div className="border-t border-fd-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>代码以 MIT License 开源 · 第三方组件与模型许可见 NOTICE.md</span>
          <span>用户手册 · 持续随版本更新</span>
        </div>
      </div>
    </footer>
  );
}
