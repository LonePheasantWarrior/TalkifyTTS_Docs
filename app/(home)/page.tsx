import Link from 'next/link';
import { Shot } from '@/components/Shot';
import { WaveBars } from '@/components/WaveBars';
import { RoleDemo } from '@/components/RoleDemo';
import { HomeDownloadButton } from '@/components/HomeDownloadButton';
import { giteeUrl } from '@/lib/shared';
import { getReleaseSnapshot } from '@/lib/release';
import {
  formatBytes,
  formatCount,
  primaryChannel,
  versionLabel,
} from '@/lib/release-types';

const providers = [
  { name: '微软 Azure', note: '43 音色 · 免 Key', tone: 'bg-sky-400', href: '/docs/providers/azure' },
  { name: '阿里云百炼', note: '153 音色 · 多语种方言', tone: 'bg-violet-400', href: '/docs/providers/aliyun' },
  { name: '火山引擎', note: '69 音色 · 风格指令', tone: 'bg-blue-400', href: '/docs/providers/volcengine' },
  { name: '腾讯云', note: '61 音色 · 超自然 2.0', tone: 'bg-cyan-400', href: '/docs/providers/tencent' },
  { name: 'MiniMax', note: '144 音色 · 32 kHz', tone: 'bg-rose-400', href: '/docs/providers/minimax' },
  { name: '小米 MiMo', note: '9 音色 · 风格指令', tone: 'bg-orange-400', href: '/docs/providers/xiaomi' },
  { name: 'Google Gemini', note: '30 音色 · 100+ 语言', tone: 'bg-emerald-400', href: '/docs/providers/google' },
  { name: 'OpenAI', note: '13 音色 · 兼容转接', tone: 'bg-teal-400', href: '/docs/providers/openai' },
  { name: 'Fish Audio', note: '在线音色库 · 免费额度', tone: 'bg-pink-400', href: '/docs/providers/fishaudio' },
  { name: 'ElevenLabs', note: '在线音色库 · 多语种', tone: 'bg-indigo-400', href: '/docs/providers/elevenlabs' },
  { name: '本地离线模型', note: '12 音色 · 离线免费', tone: 'bg-lime-400', href: '/docs/providers/local' },
];

const steps = [
  {
    no: '01',
    title: '下载安装',
    desc: '按手机架构选对安装包，几十秒装好。',
    href: '/docs/start/install',
    cta: '选择安装包',
  },
  {
    no: '02',
    title: '设为默认引擎',
    desc: '授权通知与后台运行，把 Talkify 设为系统朗读引擎。',
    href: '/docs/start/setup',
    cta: '跟随首次引导',
  },
  {
    no: '03',
    title: '打开阅读软件开听',
    desc: 'Azure 与本地模型免配置；其他供应商填入自己的 Key 即可。',
    href: '/docs/start/read',
    cta: '开始朗读',
  },
];

function CheckIcon() {
  return (
    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-lime-soft text-brand-olive dark:bg-brand-lime/15 dark:text-brand-lime">
      <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

export default async function HomePage() {
  const release = await getReleaseSnapshot();
  const primary = primaryChannel(release);
  const version = versionLabel(primary?.version);
  const totalDownloads = formatCount(release.githubTotalDownloads);
  const giteeVersion = versionLabel(release.gitee?.version);
  const primaryDownload = primary
    ? (primary.assets.find((asset) => asset.abi === 'arm64-v8a') ?? primary.assets[0])
    : null;
  const primaryDownloadSize = formatBytes(primaryDownload?.size);
  return (
    <div className="relative overflow-hidden">
      {/* ======================= Hero ======================= */}
      <section className="relative isolate">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[820px] overflow-hidden">
          <div className="tf-grid-bg absolute inset-0" />
          <div className="absolute left-1/2 top-[-20rem] size-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,hsl(70_90%_74%_/_0.72),hsl(68_90%_82%_/_0.35)_45%,transparent_70%)] dark:bg-[radial-gradient(circle,hsl(80_70%_40%_/_0.3),transparent_68%)]" />
          <div className="absolute -left-24 top-20 size-[26rem] rounded-full bg-[radial-gradient(circle,hsl(158_78%_76%_/_0.62),transparent_68%)] blur-2xl animate-tf-blob dark:bg-[radial-gradient(circle,hsl(164_65%_36%_/_0.26),transparent_68%)]" />
          <div className="absolute -right-20 top-8 size-[28rem] rounded-full bg-[radial-gradient(circle,hsl(36_97%_78%_/_0.62),transparent_68%)] blur-2xl animate-tf-blob [animation-delay:-7s] dark:bg-[radial-gradient(circle,hsl(34_75%_42%_/_0.24),transparent_68%)]" />
        </div>

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pb-12 pt-8 sm:gap-14 sm:px-8 sm:pb-16 sm:pt-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:pb-24 lg:pt-20">
          <div className="animate-tf-fade-up">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-fd-border/70 bg-fd-background/60 px-3.5 py-1.5 text-xs font-medium text-fd-muted-foreground shadow-[0_1px_0_var(--tf-sheen)_inset] backdrop-blur-md">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-olive opacity-50 dark:bg-brand-lime" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-olive dark:bg-brand-lime" />
              </span>
              {version ?? '最新版'} · Android 7.0+ · MIT 开源
            </div>

            <h1 className="mt-5 text-[2.3rem] font-extrabold leading-[1.14] tracking-[-0.035em] text-fd-foreground sm:mt-6 sm:text-6xl sm:leading-[1.12]">
              把大模型的声音
              <br />
              装进<span className="tf-mark">你的阅读软件</span>
            </h1>

            <p className="mt-5 max-w-xl text-[0.98rem] leading-[1.8] text-fd-muted-foreground sm:mt-6 sm:text-[1.05rem] sm:leading-relaxed">
              Talkify 是一款 Android 系统级 TTS 引擎。安装一次，即可在开源阅读、Google Play 图书等任意支持朗读的应用中，用
              <span className="font-semibold text-fd-foreground"> 10 家云端语音服务 </span>
              与本地离线音色开口说话。
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
              <Link
                href="/docs"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-brand-olive px-5 text-[0.93rem] font-semibold text-[hsl(68_60%_94%)] shadow-lg shadow-brand-olive/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-olive/30 sm:h-12 sm:px-6 sm:text-[0.95rem] dark:bg-brand-lime dark:text-brand-ink dark:shadow-brand-lime/15"
              >
                打开用户手册
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
              <HomeDownloadButton
                release={release}
                ariaLabel="打开下载引导，选择设备类型与下载线路"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-fd-border/80 bg-fd-background/70 px-5 text-[0.93rem] font-semibold text-fd-foreground backdrop-blur-md transition hover:-translate-y-0.5 hover:border-fd-primary/40 sm:h-12 sm:px-6 sm:text-[0.95rem]"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19h16" />
                </svg>
                下载 APK
              </HomeDownloadButton>
              <a
                href={giteeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center px-2 text-sm font-medium text-fd-muted-foreground transition hover:text-fd-foreground sm:px-3"
              >
                Gitee 国内镜像 →
              </a>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] text-fd-muted-foreground sm:text-xs">
              {primaryDownload && (
                <span className="break-all font-mono font-semibold text-fd-foreground/75">
                  {primaryDownload.name}
                </span>
              )}
              {primaryDownloadSize && <span>{primaryDownloadSize}</span>}
              {giteeVersion && giteeVersion !== version && (
                <span>Gitee 国内镜像已同步 {giteeVersion}</span>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-fd-muted-foreground sm:mt-9 sm:gap-x-6">
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">
                  {totalDownloads ?? '—'}
                </strong>{' '}
                GitHub 累计下载
              </span>
              <span className="hidden h-3 w-px bg-fd-border sm:block" />
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">11</strong> 种声音来源
              </span>
              <span className="hidden h-3 w-px bg-fd-border sm:block" />
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">0</strong> 配置开箱即用
              </span>
            </div>
          </div>

          {/* 手机与悬浮卡片 */}
          <div className="relative mx-auto w-full max-w-md animate-tf-fade-up [animation-delay:120ms]">
            <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[23rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-olive/30 dark:border-brand-lime/25" />
            <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[27rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-olive/20 dark:border-brand-lime/15" />

            <div className="animate-tf-float">
              <Shot
                src="/screenshots/app/home.webp"
                alt="Talkify 主界面"
                size="lg"
                className="max-w-[280px] sm:max-w-[300px]"
              />
            </div>

            {/* 悬浮卡片：免 Key */}
            <div className="tf-glass-strong absolute -left-2 top-14 hidden rounded-2xl border border-fd-border/65 px-3.5 py-3 shadow-xl shadow-[color:var(--tf-shadow-color)] sm:block sm:-left-6 lg:-left-10">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl tf-lime-pill text-brand-ink">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
                  </svg>
                </span>
                <div>
                  <div className="text-[0.78rem] font-bold text-fd-foreground">免 Key 开箱即用</div>
                  <div className="text-[0.68rem] text-fd-muted-foreground">Azure · 43 种音色</div>
                </div>
              </div>
            </div>

            {/* 悬浮卡片：离线 */}
            <div className="tf-glass-strong absolute -right-2 bottom-24 hidden rounded-2xl border border-fd-border/65 px-3.5 py-3 shadow-xl shadow-[color:var(--tf-shadow-color)] sm:block sm:-right-4 lg:-right-8">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-brand-olive text-brand-lime dark:bg-brand-lime dark:text-brand-ink">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v11m0 0 4-4m-4 4-4-4M5 19h14" />
                  </svg>
                </span>
                <div>
                  <div className="text-[0.78rem] font-bold text-fd-foreground">本地离线模型</div>
                  <div className="text-[0.68rem] text-fd-muted-foreground">约 200 MB · 断网可用</div>
                </div>
              </div>
            </div>

            {/* 悬浮卡片：声波 */}
            <div className="tf-glass-strong absolute -right-1 top-6 hidden items-center gap-2 rounded-2xl border border-fd-border/65 px-3 py-2.5 shadow-xl shadow-[color:var(--tf-shadow-color)] sm:flex lg:right-0">
              <WaveBars count={6} className="h-7 text-brand-olive dark:text-brand-lime" barClassName="w-[3px]" />
              <div className="text-[0.68rem] leading-tight text-fd-muted-foreground">
                边合成
                <br />
                边播放
              </div>
            </div>

            {/* 移动端：紧凑卖点条 */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:hidden">
              {[
                { t: '免 Key 即用', s: 'Azure 43 音色' },
                { t: '本地离线', s: '约 200 MB' },
                { t: '流式低延迟', s: '边合成边播' },
              ].map((item) => (
                <div key={item.t} className="tf-surface rounded-2xl px-2 py-2.5 text-center">
                  <div className="relative text-[0.76rem] font-bold text-fd-foreground">{item.t}</div>
                  <div className="relative mt-0.5 text-[0.64rem] text-fd-muted-foreground">{item.s}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 数据条 */}
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-fd-primary/20 bg-fd-card/55 shadow-[0_24px_54px_-36px_var(--tf-shadow-color)] backdrop-blur-xl">
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fd-primary/55 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute -left-16 -top-20 size-52 rounded-full bg-[radial-gradient(circle,hsl(72_90%_72%_/_0.45),transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,hsl(76_65%_40%_/_0.22),transparent_68%)]" />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-12 size-52 rounded-full bg-[radial-gradient(circle,hsl(164_75%_72%_/_0.35),transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,hsl(170_60%_40%_/_0.2),transparent_68%)]" />
            <div className="relative grid grid-cols-2 gap-px bg-fd-border/45 lg:grid-cols-4">
            {[
              { value: '10 家', label: '云端语音服务', sub: '国内直连 / 海外可选' },
              { value: '43 种', label: 'Azure 免 Key 音色', sub: '安装即可直接朗读' },
              { value: '12 种', label: '本地离线音色', sub: 'ZipVoice · 不上传文本' },
              { value: '3 种', label: '沉浸式朗读声部', sub: '旁白 / 对白 / 自定义角色' },
            ].map((s) => (
              <div key={s.label} className="bg-fd-card/45 px-4 py-5 backdrop-blur-md transition hover:bg-fd-card/75 sm:px-7 sm:py-6">
                <div className="bg-gradient-to-br from-brand-olive via-[hsl(150_58%_34%)] to-[hsl(76_72%_40%)] bg-clip-text text-2xl font-extrabold tracking-tight text-transparent dark:from-brand-lime dark:via-lime-200 dark:to-emerald-300 sm:text-3xl">{s.value}</div>
                <div className="mt-1 text-[0.82rem] font-medium text-fd-foreground/85 sm:text-sm">{s.label}</div>
                <div className="mt-0.5 text-[0.68rem] text-fd-muted-foreground sm:text-xs">{s.sub}</div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================= 特性 Bento ======================= */}
      <section id="features" className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-28">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Features</div>
          <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.2] tracking-tight text-fd-foreground sm:text-[2.5rem] sm:leading-[1.15]">
            不是又一个朗读器，
            <br />
            而是<span className="tf-underline-grad">声音引擎</span>
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-fd-muted-foreground sm:text-[1rem]">
            换掉系统自带的机械音。Talkify 接管 Android 的文字转语音通道，所有支持朗读的应用立即升级。
          </p>
        </div>

        <div className="mt-8 grid gap-3.5 sm:mt-10 sm:gap-4 lg:grid-cols-6">
          {/* 开箱即用 */}
          <div className="tf-surface group relative overflow-hidden rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/30 sm:rounded-3xl sm:p-6 lg:col-span-2">
            <div className="relative grid size-11 place-items-center rounded-2xl tf-lime-pill text-brand-ink">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />
              </svg>
            </div>
            <h3 className="relative mt-5 text-lg font-bold text-fd-foreground">开箱即用</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              Azure 43 种音色无需 API Key，本地模型下载即用。装完不用折腾任何配置。
            </p>
            <div className="relative mt-5 flex items-end gap-3 text-brand-olive/70 dark:text-brand-lime/70">
              <WaveBars count={14} className="h-9" barClassName="w-[3px]" />
            </div>
          </div>

          {/* 沉浸式朗读 */}
          <div className="group relative overflow-hidden rounded-[1.6rem] tf-ink-panel p-5 transition duration-200 hover:-translate-y-1 tf-shadow-lift ring-1 ring-white/5 sm:rounded-3xl sm:p-6 lg:col-span-4">
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand-lime/20 blur-3xl" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
                  <span className="size-1.5 rounded-full bg-brand-lime" />
                  Immersive Reading
                </div>
                <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white sm:text-2xl">沉浸式朗读</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/65">
                  自动区分旁白、对白与应答，为每个角色固定音色。小说和对话稿都能读得像广播剧。
                </p>
              </div>
              <Link
                href="/docs/features/immersive"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-lime px-4 py-2 text-xs font-bold text-brand-ink transition hover:brightness-105"
              >
                了解玩法 →
              </Link>
            </div>

            <div className="relative mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-[0.82rem] leading-7">
              <span className="rounded-lg bg-white/10 px-2 py-0.5 text-white/60">山间的雾还没散，</span>
              <span className="rounded-lg bg-brand-lime px-2 py-0.5 font-medium text-brand-ink">“我下山一趟。”</span>
              <span className="rounded-lg bg-sky-300/90 px-2 py-0.5 font-medium text-sky-950">“是，弟子明白。”</span>
              <span className="rounded-lg bg-amber-200/90 px-2 py-0.5 font-medium text-amber-950">对白</span>
              <span className="rounded-lg bg-rose-200/90 px-2 py-0.5 font-medium text-rose-950">应答</span>
              <span className="text-xs text-white/45">← 不同声部自动切换</span>
            </div>
          </div>

          {/* 10 家供应商 */}
          <div className="tf-surface rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/30 sm:rounded-3xl sm:p-6 lg:col-span-2">
            <h3 className="relative text-lg font-bold text-fd-foreground">10 家云端语音服务</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              国内海外主流供应商一站接入，随时按效果和价格切换。
            </p>
            <div className="relative mt-4 flex flex-wrap gap-1.5">
              {['阿里云百炼', '火山引擎', '腾讯云', 'Azure', 'MiniMax', '小米 MiMo', 'Gemini', 'OpenAI', 'Fish Audio', 'ElevenLabs'].map((n) => (
                <span key={n} className="rounded-full bg-fd-background/70 px-2.5 py-1 text-[0.72rem] font-medium text-fd-foreground/80 ring-1 ring-fd-border/70">
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* 本地离线 */}
          <div className="tf-surface rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/30 sm:rounded-3xl sm:p-6 lg:col-span-2">
            <div className="relative grid size-11 place-items-center rounded-2xl bg-brand-olive text-brand-lime dark:bg-brand-lime/15 dark:text-brand-lime">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="3" width="12" height="18" rx="3" />
                <path d="M9 8h6M9 12h6M9 16h3" />
              </svg>
            </div>
            <h3 className="relative mt-5 text-lg font-bold text-fd-foreground">本地离线合成</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              ZipVoice-Distill 约 200 MB 按需下载，12 个中文音色。合成不上传、无调用费用，断网也能读。
            </p>
          </div>

          {/* 风格指令 */}
          <div className="tf-surface rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/30 sm:rounded-3xl sm:p-6 lg:col-span-2">
            <div className="relative grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6" />
              </svg>
            </div>
            <h3 className="relative mt-5 text-lg font-bold text-fd-foreground">风格指令 · 导演模式</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              用一句话描述语气、场景和情绪。支持 OpenAI、Gemini、火山引擎与小米 MiMo，像给演员讲戏一样朗读。
            </p>
          </div>

          {/* 流式 + 保活 */}
          <div className="tf-surface flex flex-col justify-between gap-5 rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/30 sm:flex-row sm:items-center sm:rounded-3xl sm:p-6 lg:col-span-6">
            <div className="relative flex items-start gap-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl tf-lime-pill text-brand-ink">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h3l2-6 4 12 2-6h5" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-fd-foreground">流式低延迟，后台不断读</h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fd-muted-foreground">
                  长文自动分块并预取下一段，边合成边播放；前台服务与权限引导保障锁屏后仍能连续朗读。
                </p>
              </div>
            </div>
            <div className="relative flex flex-wrap shrink-0 items-center gap-2">
              {['1. 分块', '2. 预取', '3. 边合成边播'].map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 2
                      ? 'rounded-full bg-brand-olive px-3 py-1.5 text-xs font-semibold text-brand-lime dark:bg-brand-lime dark:text-brand-ink'
                      : 'rounded-full bg-fd-background/70 px-3 py-1.5 text-xs font-medium text-fd-muted-foreground ring-1 ring-fd-border/70'
                  }
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================= 沉浸式朗读交互演示 ======================= */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-28">
        <div className="relative overflow-hidden rounded-[2rem] tf-ink-panel p-5 ring-1 ring-white/5 sm:rounded-[2.5rem] sm:p-10 lg:p-14">
          <div aria-hidden className="pointer-events-none absolute -left-24 top-1/3 size-96 rounded-full bg-brand-lime/25 blur-3xl animate-tf-blob" />
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-sky-400/20 blur-3xl animate-tf-blob [animation-delay:-5s]" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 right-1/4 size-80 rounded-full bg-amber-300/15 blur-3xl animate-tf-blob [animation-delay:-9s]" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
            <div className="text-[hsl(64_28%_92%)]">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-brand-lime">Immersive Reading</div>
              <h2 className="mt-3 text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2.4rem]">
                让旁白和角色，
                <br />
                各说各的
              </h2>
              <p className="mt-4 text-[0.93rem] leading-relaxed text-white/65 sm:text-[0.97rem]">
                把原文粘进来，Talkify 在本地完成分段与归属，不调用额外的大模型，也不会吞掉任何一个字。
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/80">
                <li className="flex gap-2.5">
                  <CheckIcon />
                  <span><strong className="font-semibold text-white">小说模式</strong>：引号内按台词处理，紧邻的「某某说」自动归属角色</span>
                </li>
                <li className="flex gap-2.5">
                  <CheckIcon />
                  <span><strong className="font-semibold text-white">对话稿模式</strong>：逐行识别「姓名：内容」，姓名标签不朗读</span>
                </li>
                <li className="flex gap-2.5">
                  <CheckIcon />
                  <span><strong className="font-semibold text-white">不猜测、不丢字</strong>：无线索或冲突时回退旁白，原文完整保留</span>
                </li>
              </ul>
              <Link
                href="/docs/features/immersive"
                className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-brand-lime px-5 text-sm font-bold text-brand-ink transition hover:brightness-105 sm:mt-8"
              >
                查看沉浸式朗读完整指南 →
              </Link>
            </div>

            <RoleDemo />
          </div>
        </div>
      </section>

      {/* ======================= 三步开始 ======================= */}
      <section id="start" className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Quick Start</div>
            <h2 className="mt-3 text-[1.75rem] font-extrabold tracking-tight text-fd-foreground sm:text-[2.5rem]">
              三步开始朗读
            </h2>
          </div>
          <Link href="/docs/start/install" className="text-sm font-semibold text-fd-primary hover:underline">
            查看完整安装指南 →
          </Link>
        </div>

        <div className="mt-8 grid gap-3.5 sm:mt-10 sm:gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <Link
              key={s.no}
              href={s.href}
              className="tf-surface group relative overflow-hidden rounded-[1.6rem] p-5 transition duration-200 hover:-translate-y-1 hover:border-fd-primary/35 sm:rounded-3xl sm:p-6"
            >
              <div className="relative flex items-center justify-between">
                <span className="font-mono text-4xl font-extrabold tracking-tighter text-fd-border transition group-hover:text-brand-olive/60 dark:group-hover:text-brand-lime/50">
                  {s.no}
                </span>
                {i < steps.length - 1 && (
                  <span className="hidden text-fd-border md:block">→</span>
                )}
              </div>
              <h3 className="relative mt-5 text-lg font-bold text-fd-foreground sm:mt-6 sm:text-xl">{s.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-fd-muted-foreground">{s.desc}</p>
              <div className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fd-primary">
                {s.cta}
                <span className="transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 主界面预览 */}
        <div className="tf-surface mt-10 grid items-center gap-8 rounded-[2rem] p-5 sm:mt-14 sm:gap-10 sm:rounded-[2.5rem] sm:p-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Shot
            src="/screenshots/app/home.webp"
            alt="Talkify 主界面：当前模型、音色试听与声音选择"
            caption="主界面：切换模型、输入文本、挑选音色即可试听"
            className="relative max-w-[230px] sm:max-w-[250px]"
          />
          <div className="relative">
            <h3 className="text-[1.5rem] font-extrabold tracking-tight text-fd-foreground sm:text-3xl">
              界面只有一件事：
              <br />
              挑个喜欢的声音，点播放
            </h3>
            <p className="mt-4 text-[0.93rem] leading-[1.8] text-fd-muted-foreground sm:text-[0.97rem] sm:leading-relaxed">
              顶部卡片显示当前模型，点进去就能切换供应商；中间输入想试听的文本，下面选中音色点「播放」。右下角的耳机按钮进入沉浸式朗读，齿轮按钮修改当前供应商配置。
            </p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
              {[
                { t: '当前模型', d: '快速切换 11 种声音来源', href: '/docs/providers' },
                { t: '音色试听', d: '先听再选，输入任意文本试试效果', href: '/docs/features/preview' },
                { t: '风格指令', d: '自然语言控制语气，支持导演模式', href: '/docs/features/style' },
                { t: '沉浸式朗读', d: '旁白、对白、角色分别配音', href: '/docs/features/immersive' },
              ].map((item) => (
                <Link
                  key={item.t}
                  href={item.href}
                  className="rounded-2xl border border-fd-border/70 bg-fd-background/55 p-4 transition hover:border-fd-primary/35 hover:bg-fd-background/85"
                >
                  <div className="text-sm font-bold text-fd-foreground">{item.t}</div>
                  <div className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">{item.d}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================= 供应商带 ======================= */}
      <section id="providers" className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-28">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Providers</div>
          <h2 className="mt-3 text-[1.75rem] font-extrabold tracking-tight text-fd-foreground sm:text-[2.5rem]">
            11 种声音来源，随时切换
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[0.93rem] leading-relaxed text-fd-muted-foreground sm:text-[0.97rem]">
            国内供应商直连即用，海外供应商支持 HTTP / SOCKS 代理与自定义 API 地址。音色、价格、风格各不相同，选最顺耳的那个。
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-3 lg:grid-cols-3">
          {providers.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="tf-surface group flex flex-col gap-1.5 rounded-2xl px-3.5 py-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-fd-primary/35 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
            >
              <span className="relative flex items-center gap-2.5">
                <span className={`size-2.5 shrink-0 rounded-full ${p.tone} shadow-[0_0_0_4px_rgba(0,0,0,0.04)]`} />
                <span className="text-[0.86rem] font-bold text-fd-foreground sm:text-sm">{p.name}</span>
              </span>
              <span className="relative pl-[1.25rem] text-[0.68rem] text-fd-muted-foreground sm:pl-0 sm:text-xs sm:text-right">
                {p.note}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/docs/providers"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-fd-border/80 bg-fd-background/70 px-5 text-sm font-semibold text-fd-foreground backdrop-blur transition hover:border-fd-primary/40"
          >
            查看供应商对比与配置方法 →
          </Link>
        </div>
      </section>

      {/* ======================= CTA ======================= */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-28">
        <div className="tf-cta-grad relative overflow-hidden rounded-[2rem] border border-brand-olive/25 px-5 py-12 text-center sm:rounded-[2.5rem] sm:px-12 sm:py-20 dark:border-brand-lime/30">
          <div aria-hidden className="tf-dot-bg pointer-events-none absolute inset-0 opacity-40 dark:opacity-30" />
          <div aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-72 rounded-full bg-white/55 blur-3xl animate-tf-blob dark:bg-brand-lime/15" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-10 size-64 rounded-full bg-emerald-200/60 blur-3xl animate-tf-blob [animation-delay:-6s] dark:bg-emerald-400/10" />
          <div aria-hidden className="pointer-events-none absolute left-1/3 top-1/2 size-56 -translate-y-1/2 rounded-full bg-amber-100/50 blur-3xl animate-tf-blob [animation-delay:-10s] dark:bg-amber-300/5" />

          <div className="relative">
            <WaveBars count={9} className="mx-auto mb-6 h-10 justify-center text-brand-olive dark:text-brand-lime" barClassName="w-[4px]" />
            <h2 className="mx-auto max-w-2xl text-[1.7rem] font-extrabold leading-tight tracking-tight text-brand-ink sm:text-[2.6rem] dark:text-[hsl(64_28%_94%)]">
              把下一本书，交给更好听的声音
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[0.93rem] leading-relaxed text-brand-ink/70 sm:text-[0.97rem] dark:text-white/65">
              从下载安装到沉浸式朗读，用户手册把每一步都写清楚了。
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
              <Link
                href="/docs"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-ink px-5 text-sm font-bold text-brand-lime transition hover:-translate-y-0.5 sm:h-12 sm:px-6"
              >
                阅读用户手册 →
              </Link>
              <HomeDownloadButton
                release={release}
                ariaLabel="打开下载引导，选择设备类型与下载线路"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-brand-ink/25 bg-white/50 px-5 text-sm font-bold text-brand-ink backdrop-blur transition hover:-translate-y-0.5 sm:h-12 sm:px-6 dark:border-white/20 dark:bg-white/5 dark:text-white"
              >
                {version ? `下载 ${version}` : '下载最新版本'}
              </HomeDownloadButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
