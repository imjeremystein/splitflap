import type { ReactNode } from 'react';
import type { Rarity } from '@/types/domain';

interface Props {
  rarity: Rarity;
  children?: ReactNode;
  className?: string;
}

const rarityClasses: Record<Rarity, string> = {
  common: 'bg-zinc-600 text-zinc-200',
  uncommon: 'bg-emerald-700 text-emerald-100',
  rare: 'bg-blue-700 text-blue-100',
  epic: 'bg-purple-700 text-purple-100',
  legendary: 'bg-amber-600 text-amber-100 shadow-amber-500/50 shadow-sm',
};

export function Badge({ rarity, children, className = '' }: Props) {
  return (
    <span
      className={`
        inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide
        ${rarityClasses[rarity]} ${className}
      `}
    >
      {children ?? rarity}
    </span>
  );
}
