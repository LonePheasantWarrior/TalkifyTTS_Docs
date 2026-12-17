import { cn } from '@/lib/cn';

const bars = [10, 18, 26, 16, 22, 12];

export function WaveMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex items-end justify-center gap-[2.5px] h-5 w-5 text-brand-olive dark:text-brand-lime',
        className,
      )}
    >
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-[2.5px] rounded-full bg-current"
          style={{ height: `${h}px`, opacity: 0.9 }}
        />
      ))}
    </span>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <span
        className={cn(
          'grid place-items-center rounded-xl tf-lime-pill',
          compact ? 'size-7' : 'size-9',
        )}
      >
        <WaveMark className={compact ? 'h-4 w-4 scale-90' : 'h-5 w-5'} />
      </span>
      <span
        className={cn(
          'font-extrabold tracking-tight text-fd-foreground',
          compact ? 'text-[1.05rem]' : 'text-xl',
        )}
      >
        Talkify
      </span>
    </span>
  );
}
