import Link from 'next/link';
import { Shot } from '@/components/Shot';
import { WaveBars } from '@/components/WaveBars';
import { RoleDemo } from '@/components/RoleDemo';
import { giteeUrl, githubUrl } from '@/lib/shared';

const providers = [
  { name: '微软 Azure', note: '45 音色 · 免 Key', tone: 'bg-sky-400' },
  { name: '阿里云百炼', note: '48 音色 · 多语种', tone: 'bg-violet-400' },
  { name: '火山引擎', note: '443 音色 · 自然', tone: 'bg-blue-400' },
  { name: '腾讯云', note: '48 音色 · 超自然', tone: 'bg-cyan-400' },
  { name: 'MiniMax', note: '144 音色 · 32 kHz', tone: 'bg-rose-400' },
  { name: '小米 MiMo', note: '9 音色 · 风格指令', tone: 'bg-orange-400' },
  { name: 'Google Gemini', note: '30 音色 · 100+ 语言', tone: 'bg-emerald-400' },
  { name: 'OpenAI', note: '13 音色 · 兼容转接', tone: 'bg-teal-400' },
  { name: '本地 ZipVoice', note: '12 音色 · 离线免费', tone: 'bg-lime-400' },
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

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* ======================= Hero ======================= */}
      <section className="relative isolate">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="tf-grid-bg absolute inset-0" />
          <div className="absolute -left-32 -top-24 size-[28rem] rounded-full bg-brand-lime/55 blur-[110px] animate-tf-blob dark:bg-brand-lime/15" />
          <div className="absolute -right-24 top-10 size-[24rem] rounded-full bg-amber-200/45 blur-[100px] animate-tf-blob [animation-delay:-6s] dark:bg-amber-400/10" />
          <div className="absolute bottom-0 left-1/3 size-[18rem] rounded-full bg-emerald-200/35 blur-[90px] dark:bg-emerald-400/10" />
        </div>

        <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:pb-24 lg:pt-20">
          <div className="animate-tf-fade-up">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-fd-border/80 bg-fd-background/70 px-3.5 py-1.5 text-xs font-medium text-fd-muted-foreground backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-olive opacity-50 dark:bg-brand-lime" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-olive dark:bg-brand-lime" />
              </span>
              v1.1.1 · Android 7.0+ · MIT 开源
            </div>

            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.12] tracking-[-0.035em] text-fd-foreground sm:text-6xl">
              把大模型的声音
              <br />
              装进<span className="tf-mark">你的阅读软件</span>
            </h1>

            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-fd-muted-foreground">
              Talkify 是一款 Android 系统级 TTS 引擎。安装一次，即可在开源阅读、Google Play 图书等任意支持朗读的应用中，用
              <span className="font-semibold text-fd-foreground"> 8 家云端大模型 </span>
              与本地离线音色开口说话。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/docs"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand-olive px-6 text-[0.95rem] font-semibold text-[hsl(68_60%_94%)] shadow-lg shadow-brand-olive/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-olive/30 dark:bg-brand-lime dark:text-brand-ink dark:shadow-brand-lime/15"
              >
                打开用户手册
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
              <a
                href={`${githubUrl}/releases/latest`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-fd-border bg-fd-background/80 px-6 text-[0.95rem] font-semibold text-fd-foreground backdrop-blur transition hover:-translate-y-0.5 hover:border-fd-primary/40"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19h16" />
                </svg>
                下载 APK
              </a>
              <a
                href={giteeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center px-3 text-sm font-medium text-fd-muted-foreground transition hover:text-fd-foreground"
              >
                Gitee 国内镜像 →
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.82rem] text-fd-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">14k+</strong> GitHub 下载
              </span>
              <span className="hidden h-3 w-px bg-fd-border sm:block" />
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">9</strong> 种声音来源
              </span>
              <span className="hidden h-3 w-px bg-fd-border sm:block" />
              <span className="inline-flex items-center gap-2">
                <strong className="text-base font-bold text-fd-foreground">0</strong> 配置开箱即用
              </span>
            </div>
          </div>

          {/* 手机与悬浮卡片 */}
          <div className="relative mx-auto w-full max-w-md animate-tf-fade-up [animation-delay:120ms]">
            <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-olive/15 dark:border-brand-lime/15" />
            <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-olive/10 dark:border-brand-lime/10" />

            <div className="animate-tf-float">
              <Shot
                src="/screenshots/home.jpg"
                alt="Talkify 主界面"
                size="lg"
                className="max-w-[300px]"
              />
            </div>

            {/* 悬浮卡片：免 Key */}
            <div className="absolute -left-2 top-14 hidden rounded-2xl border border-fd-border/70 bg-fd-background/85 px-3.5 py-3 shadow-xl backdrop-blur-md sm:block sm:-left-6 lg:-left-10">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl tf-lime-pill text-brand-ink">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
                  </svg>
                </span>
                <div>
                  <div className="text-[0.78rem] font-bold text-fd-foreground">免 Key 开箱即用</div>
                  <div className="text-[0.68rem] text-fd-muted-foreground">Azure · 45 种音色</div>
                </div>
              </div>
            </div>

            {/* 悬浮卡片：离线 */}
            <div className="absolute -right-2 bottom-24 hidden rounded-2xl border border-fd-border/70 bg-fd-background/85 px-3.5 py-3 shadow-xl backdrop-blur-md sm:block sm:-right-4 lg:-right-8">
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
            <div className="absolute -right-1 top-6 hidden items-center gap-2 rounded-2xl border border-fd-border/70 bg-fd-background/85 px-3 py-2.5 shadow-xl backdrop-blur-md sm:flex lg:right-0">
              <WaveBars count={6} className="h-7 text-brand-olive dark:text-brand-lime" barClassName="w-[3px]" />
              <div className="text-[0.68rem] leading-tight text-fd-muted-foreground">
                边合成
                <br />
                边播放
              </div>
            </div>
          </div>
        </div>

        {/* 数据条 */}
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-fd-border/70 bg-fd-border/50 lg:grid-cols-4">
            {[
              { value: '8 家', label: '云端大模型供应商', sub: '国内直连 / 海外可选' },
              { value: '45 种', label: 'Azure 免 Key 音色', sub: '安装即可直接朗读' },
              { value: '12 种', label: '本地离线音色', sub: 'ZipVoice · 不上传文本' },
              { value: '3 种', label: '沉浸式朗读声部', sub: '旁白 / 对白 / 自定义角色' },
            ].map((s) => (
              <div key={s.label} className="bg-fd-background/85 px-5 py-6 backdrop-blur sm:px-7">
                <div className="text-2xl font-extrabold tracking-tight text-fd-foreground sm:text-3xl">{s.value}</div>
                <div className="mt-1 text-sm font-medium text-fd-foreground/85">{s.label}</div>
                <div className="mt-0.5 text-xs text-fd-muted-foreground">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================= 特性 Bento ======================= */}
      <section id="features" className="mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Features</div>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fd-foreground sm:text-[2.5rem] sm:leading-[1.15]">
            不是又一个朗读器，
            <br />
            而是<span className="tf-underline-grad">声音引擎</span>
          </h2>
          <p className="mt-4 text-[1rem] leading-relaxed text-fd-muted-foreground">
            换掉系统自带的机械音。Talkify 接管 Android 的文字转语音通道，所有支持朗读的应用立即升级。
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-6">
          {/* 开箱即用 */}
          <div className="group relative overflow-hidden rounded-3xl border border-fd-border/70 bg-fd-card/70 p-6 transition hover:-translate-y-1 hover:border-fd-primary/30 tf-shadow-lift lg:col-span-2">
            <div className="grid size-11 place-items-center rounded-2xl tf-lime-pill text-brand-ink">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />
              </svg>
            </div>
            <h3 className="mt-5 text-lg font-bold text-fd-foreground">开箱即用</h3>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              Azure 45 种音色无需 API Key，本地模型下载即用。装完不用折腾任何配置。
            </p>
            <div className="mt-5 flex items-end gap-3 text-brand-olive/70 dark:text-brand-lime/70">
              <WaveBars count={14} className="h-9" barClassName="w-[3px]" />
            </div>
          </div>

          {/* 沉浸式朗读 */}
          <div className="group relative overflow-hidden rounded-3xl tf-ink-panel p-6 transition hover:-translate-y-1 tf-shadow-lift lg:col-span-4">
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand-lime/20 blur-3xl" />
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
                  <span className="size-1.5 rounded-full bg-brand-lime" />
                  Immersive Reading
                </div>
                <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">沉浸式朗读</h3>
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

            <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-[0.82rem] leading-7">
              <span className="rounded-lg bg-white/10 px-2 py-0.5 text-white/60">山间的雾还没散，</span>
              <span className="rounded-lg bg-brand-lime px-2 py-0.5 font-medium text-brand-ink">“我下山一趟。”</span>
              <span className="rounded-lg bg-sky-300/90 px-2 py-0.5 font-medium text-sky-950">“是，弟子明白。”</span>
              <span className="rounded-lg bg-amber-200/90 px-2 py-0.5 font-medium text-amber-950">对白</span>
              <span className="rounded-lg bg-rose-200/90 px-2 py-0.5 font-medium text-rose-950">应答</span>
              <span className="text-xs text-white/45">← 不同声部自动切换</span>
            </div>
          </div>

          {/* 8 家供应商 */}
          <div className="rounded-3xl border border-fd-border/70 bg-fd-card/70 p-6 transition hover:-translate-y-1 hover:border-fd-primary/30 tf-shadow-lift lg:col-span-2">
            <h3 className="text-lg font-bold text-fd-foreground">8 家云端大模型</h3>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              国内海外主流供应商一站接入，随时按效果和价格切换。
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {['阿里云百炼', '火山引擎', '腾讯云', 'Azure', 'MiniMax', '小米 MiMo', 'Gemini', 'OpenAI'].map((n) => (
                <span key={n} className="rounded-full bg-fd-background px-2.5 py-1 text-[0.72rem] font-medium text-fd-foreground/80 ring-1 ring-fd-border/70">
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* 本地离线 */}
          <div className="rounded-3xl border border-fd-border/70 bg-fd-card/70 p-6 transition hover:-translate-y-1 hover:border-fd-primary/30 tf-shadow-lift lg:col-span-2">
            <div className="grid size-11 place-items-center rounded-2xl bg-brand-olive text-brand-lime dark:bg-brand-lime/15 dark:text-brand-lime">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="3" width="12" height="18" rx="3" />
                <path d="M9 8h6M9 12h6M9 16h3" />
              </svg>
            </div>
            <h3 className="mt-5 text-lg font-bold text-fd-foreground">本地离线合成</h3>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              ZipVoice-Distill 约 200 MB 按需下载，12 个中文音色。合成不上传、无调用费用，断网也能读。
            </p>
          </div>

          {/* 风格指令 */}
          <div className="rounded-3xl border border-fd-border/70 bg-fd-card/70 p-6 transition hover:-translate-y-1 hover:border-fd-primary/30 tf-shadow-lift lg:col-span-2">
            <div className="grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6" />
              </svg>
            </div>
            <h3 className="mt-5 text-lg font-bold text-fd-foreground">风格指令 · 导演模式</h3>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
              用一句话描述语气、场景和情绪。支持 OpenAI、Gemini 与小米 MiMo，像给演员讲戏一样朗读。
            </p>
          </div>

          {/* 流式 + 保活 */}
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-fd-border/70 bg-fd-card/70 p-6 transition hover:-translate-y-1 hover:border-fd-primary/30 tf-shadow-lift sm:flex-row sm:items-center lg:col-span-6">
            <div className="flex items-start gap-4">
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
            <div className="flex shrink-0 items-center gap-2">
              {['1. 分块', '2. 预取', '3. 边合成边播'].map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 2
                      ? 'rounded-full bg-brand-olive px-3 py-1.5 text-xs font-semibold text-brand-lime dark:bg-brand-lime dark:text-brand-ink'
                      : 'rounded-full bg-fd-background px-3 py-1.5 text-xs font-medium text-fd-muted-foreground ring-1 ring-fd-border/70'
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
      <section className="mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <div className="relative overflow-hidden rounded-[2.5rem] tf-ink-panel p-6 sm:p-10 lg:p-14">
          <div aria-hidden className="pointer-events-none absolute -left-24 top-1/3 size-80 rounded-full bg-brand-lime/15 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="text-[hsl(64_28%_92%)]">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-brand-lime">Immersive Reading</div>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-[2.4rem]">
                让旁白和角色，
                <br />
                各说各的
              </h2>
              <p className="mt-4 text-[0.97rem] leading-relaxed text-white/65">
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
                className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-brand-lime px-5 text-sm font-bold text-brand-ink transition hover:brightness-105"
              >
                查看沉浸式朗读完整指南 →
              </Link>
            </div>

            <RoleDemo />
          </div>
        </div>
      </section>

      {/* ======================= 三步开始 ======================= */}
      <section id="start" className="mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Quick Start</div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fd-foreground sm:text-[2.5rem]">
              三步开始朗读
            </h2>
          </div>
          <Link href="/docs/start/install" className="text-sm font-semibold text-fd-primary hover:underline">
            查看完整安装指南 →
          </Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <Link
              key={s.no}
              href={s.href}
              className="group relative overflow-hidden rounded-3xl border border-fd-border/70 bg-fd-card/60 p-6 transition hover:-translate-y-1 hover:border-fd-primary/35 hover:bg-fd-card tf-shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-4xl font-extrabold tracking-tighter text-fd-border group-hover:text-brand-olive/60 dark:group-hover:text-brand-lime/50">
                  {s.no}
                </span>
                {i < steps.length - 1 && (
                  <span className="hidden text-fd-border md:block">→</span>
                )}
              </div>
              <h3 className="mt-6 text-xl font-bold text-fd-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{s.desc}</p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fd-primary">
                {s.cta}
                <span className="transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 主界面预览 */}
        <div className="mt-14 grid items-center gap-10 rounded-[2.5rem] border border-fd-border/70 bg-fd-card/50 p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Shot
            src="/screenshots/home.jpg"
            alt="Talkify 主界面：当前模型、音色试听与声音选择"
            caption="主界面：切换模型、输入文本、挑选音色即可试听"
            className="max-w-[250px]"
          />
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight text-fd-foreground sm:text-3xl">
              界面只有一件事：
              <br />
              挑个喜欢的声音，点播放
            </h3>
            <p className="mt-4 text-[0.97rem] leading-relaxed text-fd-muted-foreground">
              顶部卡片显示当前模型，点进去就能切换供应商；中间输入想试听的文本，下面选中音色点「播放」。右下角的耳机按钮进入沉浸式朗读，齿轮按钮修改当前供应商配置。
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { t: '当前模型', d: '快速切换 8 家云端供应商与本地模型', href: '/docs/providers' },
                { t: '音色试听', d: '先听再选，输入任意文本试试效果', href: '/docs/features/preview' },
                { t: '风格指令', d: '自然语言控制语气，支持导演模式', href: '/docs/features/style' },
                { t: '沉浸式朗读', d: '旁白、对白、角色分别配音', href: '/docs/features/immersive' },
              ].map((item) => (
                <Link
                  key={item.t}
                  href={item.href}
                  className="rounded-2xl border border-fd-border/70 bg-fd-background/70 p-4 transition hover:border-fd-primary/35 hover:bg-fd-background"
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
      <section id="providers" className="mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-fd-primary">Providers</div>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fd-foreground sm:text-[2.5rem]">
            9 种声音来源，随时切换
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[0.97rem] leading-relaxed text-fd-muted-foreground">
            国内供应商直连即用，海外供应商支持 HTTP / SOCKS 代理与自定义 API 地址。音色、价格、风格各不相同，选最顺耳的那个。
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((p) => (
            <div
              key={p.name}
              className="flex items-center justify-between gap-3 rounded-2xl border border-fd-border/70 bg-fd-card/60 px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-fd-primary/30 hover:bg-fd-card"
            >
              <div className="flex items-center gap-3">
                <span className={`size-2.5 rounded-full ${p.tone} shadow-[0_0_0_4px_rgba(0,0,0,0.04)]`} />
                <span className="text-sm font-bold text-fd-foreground">{p.name}</span>
              </div>
              <span className="text-xs text-fd-muted-foreground">{p.note}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/docs/providers"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-fd-border bg-fd-background/80 px-5 text-sm font-semibold text-fd-foreground transition hover:border-fd-primary/40"
          >
            查看供应商对比与配置方法 →
          </Link>
        </div>
      </section>

      {/* ======================= CTA ======================= */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-brand-olive/20 bg-gradient-to-br from-brand-lime-soft via-brand-lime to-[hsl(76_52%_72%)] px-6 py-14 text-center sm:px-12 sm:py-20 dark:border-brand-lime/20 dark:from-[hsl(84_32%_16%)] dark:via-[hsl(84_34%_19%)] dark:to-[hsl(82_32%_13%)]">
          <div aria-hidden className="tf-dot-bg pointer-events-none absolute inset-0 opacity-30 dark:opacity-20" />
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/40 blur-3xl dark:bg-brand-lime/10" />

          <div className="relative">
            <WaveBars count={9} className="mx-auto mb-6 h-10 justify-center text-brand-olive dark:text-brand-lime" barClassName="w-[4px]" />
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-brand-ink sm:text-[2.6rem] dark:text-[hsl(64_28%_94%)]">
              把下一本书，交给更好听的声音
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[0.97rem] leading-relaxed text-brand-ink/70 dark:text-white/65">
              从下载安装到沉浸式朗读，用户手册把每一步都写清楚了。
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/docs"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-ink px-6 text-sm font-bold text-brand-lime transition hover:-translate-y-0.5"
              >
                阅读用户手册 →
              </Link>
              <a
                href={`${githubUrl}/releases/latest`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-brand-ink/25 bg-white/50 px-6 text-sm font-bold text-brand-ink backdrop-blur transition hover:-translate-y-0.5 dark:border-white/20 dark:bg-white/5 dark:text-white"
              >
                下载最新版本
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
