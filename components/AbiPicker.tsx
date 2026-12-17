'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

type Option = {
  id: string;
  abi: string;
  label: string;
  hint: string;
  detail: string;
};

const OPTIONS: Option[] = [
  {
    id: 'modern',
    abi: 'arm64-v8a',
    label: '主流手机',
    hint: '2018 年后的绝大多数机型',
    detail: '目前绝大多数在售 Android 手机都使用 64 位处理器，优先选择这个版本。',
  },
  {
    id: 'legacy',
    abi: 'armeabi-v7a',
    label: '老旧 32 位手机',
    hint: '较早的 32 位设备',
    detail: '适用于仍在使用的 32 位旧机型。如果不确定手机是不是 32 位，直接选通用版更稳。',
  },
  {
    id: 'emulator',
    abi: 'x86_64',
    label: '电脑模拟器',
    hint: 'Android Studio 等 x86 模拟器',
    detail: '面向电脑上的 x86_64 架构 Android 模拟器；真机请勿选择此项。',
  },
  {
    id: 'universal',
    abi: 'universal',
    label: '不确定',
    hint: '全架构通用包，体积更大',
    detail: '包含全部架构的代码，任何设备都能安装，只是安装包会更大一些。',
  },
];

export function AbiPicker() {
  const [selected, setSelected] = useState<Option>(OPTIONS[0]);
  const fileName = `Talkify-v1.1.1-${selected.abi}.apk`;

  return (
    <div className="not-prose my-6 overflow-hidden rounded-3xl border border-fd-border bg-fd-card/70 tf-shadow-lift">
      <div className="border-b border-fd-border/70 px-5 py-4 sm:px-6">
        <div className="text-sm font-semibold text-fd-foreground">你的手机该下哪个包？</div>
        <div className="mt-1 text-xs text-fd-muted-foreground">点一下设备类型，直接看答案</div>
      </div>

      <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
        {OPTIONS.map((o) => {
          const active = selected.id === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => setSelected(o)}
              className={cn(
                'rounded-2xl border px-4 py-3 text-left transition',
                active
                  ? 'border-brand-olive/60 bg-brand-lime-soft/70 dark:border-brand-lime/50 dark:bg-brand-lime/10'
                  : 'border-fd-border bg-fd-background/70 hover:border-fd-primary/40 hover:bg-fd-muted/60',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fd-foreground">{o.label}</span>
                <span
                  className={cn(
                    'size-4 rounded-full border transition',
                    active
                      ? 'border-brand-olive bg-brand-olive dark:border-brand-lime dark:bg-brand-lime'
                      : 'border-fd-border',
                  )}
                />
              </div>
              <div className="mt-0.5 text-xs text-fd-muted-foreground">{o.hint}</div>
            </button>
          );
        })}
      </div>

      <div className="mx-4 mb-4 flex flex-col gap-3 rounded-2xl bg-fd-background/90 p-4 ring-1 ring-fd-border/70 sm:mx-5 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-medium text-fd-muted-foreground">推荐下载</div>
          <code className="mt-1 inline-block break-all rounded-lg bg-brand-lime-soft/80 px-2.5 py-1 font-mono text-[0.82rem] font-semibold text-brand-ink dark:bg-brand-lime/15 dark:text-brand-lime">
            {fileName}
          </code>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-fd-muted-foreground">{selected.detail}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-[#171a10] px-3 py-2 text-center font-mono text-[0.7rem] leading-tight text-brand-lime">
          {selected.abi}
        </div>
      </div>
    </div>
  );
}
