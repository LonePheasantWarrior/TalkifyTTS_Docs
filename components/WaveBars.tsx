import { cn } from '@/lib/cn';

const heights = [34, 62, 46, 88, 54, 72, 40, 96, 58, 76, 36, 64, 48, 82, 44, 68, 52, 90, 38, 60];

/** 纯 CSS 动画声波条，用于首页 Hero 与卡片装饰（零 JS） */
export function WaveBars({
  count = 12,
  className,
  barClassName,
  active = true,
}: {
  count?: number;
  className?: string;
  barClassName?: string;
  active?: boolean;
}) {
  return (
    <div aria-hidden className={cn('flex items-center gap-[5px] h-16', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={cn('tf-bar w-1', barClassName)}
          style={{
            height: `${heights[i % heights.length]}%`,
            animationDelay: `${(i % 7) * 0.13}s`,
            animationPlayState: active ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  );
}
