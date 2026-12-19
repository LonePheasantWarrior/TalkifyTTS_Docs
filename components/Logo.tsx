import { cn } from '@/lib/cn';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * 站点品牌标识：直接使用应用图标（app/icon.png，与 favicon、OG 图同源），
 * 不再在文字左侧另画一套自制的波形图标，保持与软件本体一致。
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  const iconSize = compact ? 26 : 32;
  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <img
        src={`${basePath}/icon.png`}
        alt=""
        width={iconSize}
        height={iconSize}
        draggable={false}
        className="shrink-0 object-contain"
        style={{ width: iconSize, height: iconSize }}
      />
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
