import { memo } from 'react';
import type { ReactNode } from 'react';
import { GlassCard } from '../GlassCard/GlassCard';
import { Typography } from '../Typography/Typography';
import { cx } from '../../utils/cx';

export interface TableOfContentsItem {
  id: string;
  title: string;
}

export interface TableOfContentsProps {
  items: TableOfContentsItem[];
  activeId: string;
  onSelect: (id: string) => void;
  icon?: ReactNode;
  accentColor?: 'indigo' | 'sky' | 'emerald';
  title?: string;
  className?: string;
}

export const TableOfContents = memo(function TableOfContents({
  items,
  activeId,
  onSelect,
  icon,
  accentColor = 'indigo',
  title = 'Table of Contents',
  className,
}: TableOfContentsProps): React.ReactElement {
  const accentClasses = {
    indigo: {
      active: 'bg-indigo-600/30 text-[color-mix(in_srgb,#6366f1_30%,var(--color))] border-indigo-500/50 shadow-[0_0_12px_rgba(99,102,241,0.25)]',
      dot: 'bg-indigo-400 text-indigo-400',
      text: 'text-[color-mix(in_srgb,#6366f1_30%,var(--color))]',
    },
    sky: {
      active: 'bg-sky-600/30 text-[color-mix(in_srgb,#38bdf8_30%,var(--color))] border-sky-500/50 shadow-[0_0_12px_rgba(56,189,248,0.25)]',
      dot: 'bg-sky-400 text-sky-400',
      text: 'text-[color-mix(in_srgb,#38bdf8_30%,var(--color))]',
    },
    emerald: {
      active: 'bg-emerald-600/30 text-[color-mix(in_srgb,#34d399_30%,var(--color))] border-emerald-500/50 shadow-[0_0_12px_rgba(52,211,153,0.25)]',
      dot: 'bg-emerald-400 text-emerald-400',
      text: 'text-[color-mix(in_srgb,#34d399_30%,var(--color))]',
    },
  }[accentColor];

  return (
    <GlassCard className={cx('p-5 bg-[var(--glassBg)] border-[var(--glassBorder)] rounded-2xl flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between border-b border-[var(--glassBorder)] pb-3">
        <Typography variant="heading" uiSize="sm" className="font-bold flex items-center gap-2 text-[var(--color)]">
          {icon ? <span className={accentClasses.text}>{icon}</span> : null}
          {title}
        </Typography>
        <span className="text-[10px] uppercase font-bold text-[var(--textSecondary)] bg-[var(--primaryTint)] px-2 py-0.5 rounded">
          {items.length} Sections
        </span>
      </div>

      <nav className="flex flex-col gap-1 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={cx(
                'text-left text-sm px-3.5 py-2.5 rounded-xl transition-all font-medium flex items-center justify-between no-underline border',
                isActive
                  ? cx('font-semibold', accentClasses.active)
                  : 'bg-transparent border-transparent text-[var(--textSecondary)] hover:text-[var(--color)] hover:bg-[var(--glassBgHover)] hover:border-[var(--glassBorder)]',
              )}
            >
              <span className="truncate">{item.title}</span>
              {isActive ? (
                <span className={cx('w-2 h-2 rounded-full shrink-0 ml-2 shadow-[0_0_8px_currentColor]', accentClasses.dot)} />
              ) : null}
            </button>
          );
        })}
      </nav>
    </GlassCard>
  );
});
