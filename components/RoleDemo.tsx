'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

type Segment = { text: string; role: string; label?: string };
type Line = { segments: Segment[]; tag?: boolean };

const ROLE_STYLE: Record<string, string> = {
  旁白: 'bg-fd-muted text-fd-muted-foreground',
  对白: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
  应答: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300',
  张三: 'bg-brand-lime-soft text-brand-ink dark:bg-brand-lime/20 dark:text-brand-lime',
  李四: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300',
  小林: 'bg-brand-lime-soft text-brand-ink dark:bg-brand-lime/20 dark:text-brand-lime',
  阿晴: 'bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300',
};

const NOVEL: Line[] = [
  {
    segments: [
      { text: '张三推开门，风雪灌了进来。', role: '旁白' },
    ],
  },
  {
    segments: [
      { text: '“你先走。”', role: '张三' },
      { text: '张三说。', role: '旁白' },
    ],
  },
  {
    segments: [
      { text: '“我不走。”', role: '李四' },
      { text: '李四说。', role: '旁白' },
    ],
  },
  {
    segments: [{ text: '“听我的。”', role: '对白' }],
  },
  {
    segments: [{ text: '“好吧。”', role: '应答' }],
  },
];

const SCRIPT: Line[] = [
  {
    segments: [{ text: '雨停了，屋檐还在滴水。', role: '旁白' }],
  },
  {
    tag: true,
    segments: [{ text: '小林：', role: '旁白', label: '标签不朗读' }, { text: '现在出发吗？', role: '小林' }],
  },
  {
    tag: true,
    segments: [{ text: '阿晴：', role: '旁白', label: '标签不朗读' }, { text: '等一下，带上相机。', role: '阿晴' }],
  },
  {
    tag: true,
    segments: [{ text: '小林：', role: '旁白', label: '标签不朗读' }, { text: '好，海边见！', role: '小林' }],
  },
];

const MODES = [
  { id: 'novel', label: '小说模式', desc: '引号里的话交给角色，旁白保持叙述' },
  { id: 'script', label: '对话稿模式', desc: '按「姓名：台词」逐行识别，标签不朗读' },
] as const;

export function RoleDemo() {
  const [mode, setMode] = useState<'novel' | 'script'>('novel');
  const lines = mode === 'novel' ? NOVEL : SCRIPT;
  const activeMode = MODES.find((m) => m.id === mode)!;

  return (
    <div className="not-prose overflow-hidden rounded-3xl border border-white/10 tf-ink-panel text-[hsl(64_28%_92%)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex rounded-full bg-white/10 p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition',
                mode === m.id
                  ? 'bg-brand-lime text-brand-ink shadow'
                  : 'text-white/70 hover:text-white',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-white/55">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-70 animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-brand-lime" />
          </span>
          实时解析示意
        </div>
      </div>

      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <p className="mb-4 text-xs text-white/55">{activeMode.desc}</p>
        <div className="space-y-3">
          {lines.map((line, li) => (
            <div key={li} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-8">
              {line.segments.map((seg, si) => (
                <span key={si} className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      'rounded-lg px-1.5 py-0.5 text-[0.95rem] leading-6 transition',
                      ROLE_STYLE[seg.role] ?? ROLE_STYLE['旁白'],
                      seg.label && 'line-through decoration-1 opacity-45',
                    )}
                    title={seg.label}
                  >
                    {seg.text}
                  </span>
                  {!seg.label && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-px text-[10px] font-medium tracking-wide',
                        ROLE_STYLE[seg.role] ?? ROLE_STYLE['旁白'],
                      )}
                    >
                      {seg.role}
                    </span>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 px-5 py-3 text-[11px] text-white/55 sm:px-7">
        <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-white/40" />旁白音色</span>
        <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-brand-lime" />已绑定角色</span>
        <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-amber-300" />对白音色</span>
        <span className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full bg-rose-300" />应答音色</span>
        <span className="ml-auto hidden sm:inline">示意效果，实际取决于原文与你的配置</span>
      </div>
    </div>
  );
}
